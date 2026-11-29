import assert from "node:assert/strict";
import test from "node:test";
import type { OwnerAuditEntry, OwnerProduct, OwnerSummary } from "@workspace/api-client-react";
import { bundlePrice, cleanCode, codePattern, gradeFor, isBottleCount, isWholeBaht, phonePattern } from "./loyalty-api.ts";
import { MENU, cartTotal, lineTotal, orderSummary, promoSavings } from "./menu-data.ts";
import { validateCsv } from "./owner-products-csv.ts";
import { buildOwnerActivityCsv, buildOwnerSalesCsv, escapeCsvCell } from "./owner-reports-csv.ts";
import {
  canRequestRewardRedemption,
  createRedemptionAttemptTracker,
  createSingleFlightGuard,
  hasActivePendingRedemption,
} from "./redemption-guard.ts";
import {
  formatConnectError,
  getConnectOptions,
  listConfiguredConnectors,
  normalizeConnectorKey,
  resolveConnector,
  verifyConnectRouteSecret,
} from "../../lib/vercel-connect.ts";

test("100x100 simulator (10,000 rounds): menu pricing, 3G Super Boof promo, and negative/NaN guardrails", () => {
  let rounds = 0;
  const superBoof = MENU.find((m) => m.id === "cannabis-superboof")!;

  for (let outer = 0; outer < 100; outer += 1) {
    for (let inner = 0; inner < 100; inner += 1) {
      rounds += 1;
      const sbQty = outer;
      const redQty = inner % 15;
      const kingQty = (outer + inner) % 9;

      const expectedSb = Math.floor(sbQty / 3) * 100 + (sbQty % 3) * 40;
      const actualSb = lineTotal(superBoof, sbQty);
      assert.equal(actualSb, expectedSb, `round ${rounds}: superboof qty=${sbQty}`);

      const cart: Record<string, number> = {
        "cannabis-superboof": sbQty,
        "kratom-red": redQty,
        "cannabis-king": kingQty,
        "kratom-silver": -5, // negative quantity must clamp to 0
      };

      const expectedTotal = expectedSb + redQty * 50 + kingQty * 40;
      assert.equal(cartTotal(cart), expectedTotal);
      assert.equal(promoSavings(cart), Math.floor(sbQty / 3) * 20);
      assert.equal(bundlePrice(redQty), redQty * 50);

      if (sbQty >= 3 && inner === 0) {
        const summary = orderSummary(cart);
        assert.match(summary, /ส่วนลดโปร 3G ร้อย/);
      }
    }
  }

  assert.equal(lineTotal(superBoof, -10), 0);
  assert.equal(lineTotal(superBoof, Number.NaN), 0);
  assert.equal(promoSavings({ "cannabis-superboof": -6 }), 0);
  assert.equal(rounds, 10_000);
});

test("100x100 simulator (10,000 rounds): redemption guard, idempotent request tracker, and single-flight lock", async () => {
  let rounds = 0;
  let idCounter = 0;
  const tracker = createRedemptionAttemptTracker(() => `req-${++idCounter}`);
  const guard = createSingleFlightGuard();

  for (let outer = 0; outer < 100; outer += 1) {
    for (let inner = 0; inner < 100; inner += 1) {
      rounds += 1;
      const rewardId = `reward-${outer}`;
      const id1 = tracker.getOrCreateRequestId(rewardId);
      const id2 = tracker.getOrCreateRequestId(rewardId);
      assert.equal(id1, id2, "retry within same reward attempt must reuse request_id");

      const balance = (outer - 10) * 2 + (inner % 25);
      const pointsCost = 10 + (outer % 3) * 5;
      const hasPending = inner % 7 === 0;
      const isSubmitting = inner % 11 === 0;

      const allowed = canRequestRewardRedemption({
        balance,
        pointsCost,
        hasPending,
        isSubmitting,
      });
      const expected = !isSubmitting && !hasPending && balance >= Math.max(pointsCost, 10);
      assert.equal(allowed, expected);
    }
    tracker.clear(`reward-${outer}`);
  }

  assert.equal(
    canRequestRewardRedemption({
      balance: Number.NaN,
      pointsCost: 10,
      hasPending: false,
      isSubmitting: false,
    }),
    false,
  );
  assert.equal(hasActivePendingRedemption([{ status: " pending " }]), true);

  let concurrentRuns = 0;
  await Promise.all(
    Array.from({ length: 100 }, () =>
      guard.run(async () => {
        concurrentRuns += 1;
        await Promise.resolve();
      }),
    ),
  );
  assert.equal(concurrentRuns, 1);
  assert.equal(rounds, 10_000);
});

test("100x100 simulator (10,000 rounds): CSV catalog validator, report generator, and Vercel Connect secret guard", () => {
  let rounds = 0;
  const existing: OwnerProduct[] = [
    {
      id: "p1",
      name: "สูตรแดง",
      category: "กระท่อม",
      description: "",
      price_baht: 50,
      stock_quantity: 10,
      stock_unit: "ขวด",
      has_image: false,
      is_active: true,
      created_at: "",
      updated_at: "",
    },
  ];

  for (let outer = 0; outer < 100; outer += 1) {
    const csvHeader = "category,name,description,price_baht,stock_quantity,stock_unit";
    const validCsv = `${csvHeader}\nกระท่อม,สินค้า-${outer},รายละเอียด,${50 + outer},${outer},ขวด`;
    const parsed = validateCsv(validCsv, existing);
    assert.equal(parsed.errors.length, 0);
    assert.equal(parsed.rows[0]?.row.price_baht, 50 + outer);

    for (let inner = 0; inner < 100; inner += 1) {
      rounds += 1;
      const points = outer * 2 + (inner % 50);
      const grade = gradeFor(points);
      assert.equal(
        grade,
        points >= 100 ? "Black VIP" : points >= 40 ? "Gold" : "Green Card / สมาชิกใหม่",
      );

      const code = cleanCode(`jg-${outer}${inner}ab`);
      assert.ok(code.length <= 8);
      assert.equal(isWholeBaht(String(outer * 100 + inner + 1)), true);
      assert.equal(isBottleCount(String((inner % 999) + 1)), true);

      const cell = escapeCsvCell(inner % 2 === 0 ? `=CMD(${outer},${inner})` : `Item "${outer},${inner}"`);
      assert.equal(cell.startsWith("="), false);

      const secret = `sec-${outer}`;
      const okCheck = verifyConnectRouteSecret(
        new Headers({ "x-vercel-connect-secret": secret }),
        { VERCEL_CONNECT_ROUTE_SECRET: secret },
      );
      assert.equal(okCheck.ok, true);

      const badCheck = verifyConnectRouteSecret(
        new Headers({ "x-vercel-connect-secret": `${secret}-wrong` }),
        { VERCEL_CONNECT_ROUTE_SECRET: secret },
      );
      assert.equal(badCheck.ok, false);
    }
  }

  assert.equal(codePattern.test("JG0001"), true);
  assert.equal(phonePattern.test("0812345678"), true);
  assert.equal(normalizeConnectorKey("jaguar-line"), "JAGUAR_LINE");
  assert.deepEqual(
    listConfiguredConnectors({ VERCEL_CONNECTOR_LINE: "oauth/line" }),
    ["line"],
  );
  assert.equal(
    resolveConnector("line", { VERCEL_CONNECTOR_LINE: "oauth/line" }),
    "oauth/line",
  );
  assert.equal(getConnectOptions({ VERCEL_CONNECT_REGION: "sin1" }).region, "sin1");
  assert.equal(formatConnectError(new Error("unexpected")).status, 500);

  const summary: OwnerSummary = {
    today_sales: 1000,
    total_sales: 5000,
    today_visits: 10,
    total_visits: 50,
    today_points_issued: 10,
    today_redemptions: 1,
    redemptions: 5,
    members: 25,
    kratom_members: 20,
    cannabis_members: 5,
    by_formula: [],
  };
  const salesCsv = buildOwnerSalesCsv(summary);
  assert.ok(salesCsv.startsWith("\uFEFF"));

  const events: OwnerAuditEntry[] = [
    {
      id: "e1",
      event_type: "sale",
      member_code: "JG0001",
      member_label: "Tester",
      description: "Test sale",
      points_delta: 1,
      status: "completed",
      created_at: "2026-11-28T10:00:00.000Z",
    },
  ];
  const activityCsv = buildOwnerActivityCsv(events);
  assert.ok(activityCsv.startsWith("\uFEFF"));

  assert.equal(rounds, 10_000);
});
