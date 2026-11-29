import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import {
  canRequestRewardRedemption,
  createRedemptionAttemptTracker,
  createSingleFlightGuard,
  hasActivePendingRedemption,
} from "./redemption-guard.ts";

const houseDir = resolve(import.meta.dirname, "../../..");

function readProjectFile(relPath: string): string {
  return readFileSync(resolve(houseDir, relPath), "utf8");
}

test("v3-wallet.css uses Design System v3 tokens.css & components.css with zero hardcoded colors", () => {
  const css = readProjectFile("src/app/v3-wallet.css");
  assert.match(css, /@import\s+["']\.\.\/\.\.\/\.\.\/\.\.\/design-system\/tokens\.css["']/);
  assert.match(css, /@import\s+["']\.\.\/\.\.\/\.\.\/\.\.\/design-system\/components\.css["']/);

  const withoutImports = css.replace(/@import[^;]+;/g, "");
  assert.doesNotMatch(withoutImports, /#[0-9a-fA-F]{3,8}\b/, "must not hardcode hex colors");
  assert.doesNotMatch(withoutImports, /\brgba?\s*\(/i, "must not hardcode rgb/rgba colors");
  assert.doesNotMatch(withoutImports, /\bhsla?\s*\(/i, "must not hardcode hsl/hsla colors");

  assert.match(css, /max-width:\s*390px/, "wallet card must enforce 390px spec");
  assert.match(css, /\.wallet-action-btn\s*\{[\s\S]*?min-height:\s*var\(--tap\)/, "quick actions must enforce var(--tap)");
});

test("landing page follows strict 3-tier order and wallet pass preserves club tags & quick actions", () => {
  const welcome = readProjectFile("src/components/brand/welcome.tsx");
  const wallet = readProjectFile("src/components/brand/wallet-member-pass.tsx");

  for (const [name, source] of [["welcome.tsx", welcome], ["wallet-member-pass.tsx", wallet]] as const) {
    assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b/, `${name} must not hardcode hex colors`);
    assert.doesNotMatch(source, /\brgba?\s*\(/i, `${name} must not hardcode rgb/rgba colors`);
    assert.doesNotMatch(source, /\bhsla?\s*\(/i, `${name} must not hardcode hsl/hsla colors`);
  }

  const layer1 = welcome.indexOf('data-testid="landing-layer-card"');
  const layer2 = welcome.indexOf('data-testid="landing-layer-promo"');
  const layer3 = welcome.indexOf('data-testid="landing-layer-store"');
  assert.ok(layer1 > -1 && layer2 > layer1 && layer3 > layer2, "landing layers must appear in 1 -> 2 -> 3 order");

  assert.match(wallet, /KRATOM PASS · CROWN GOLD/);
  assert.match(wallet, /CANNABIS PASS · JAGUAR GREEN/);
  assert.match(wallet, /data-testid="card-action-scan"/);
  assert.match(wallet, /data-testid="card-action-history"/);
  assert.match(wallet, /data-testid="card-action-redeem"/);
});

test("redemption guard prevents duplicate requests, concurrent double-taps, and double deductions", async () => {
  let seq = 0;
  const tracker = createRedemptionAttemptTracker(() => `req-${++seq}`);
  const firstId = tracker.getOrCreateRequestId("reward-a");
  const retryId = tracker.getOrCreateRequestId("reward-a");
  const otherRewardId = tracker.getOrCreateRequestId("reward-b");

  assert.equal(firstId, "req-1");
  assert.equal(retryId, "req-1", "retries for the same reward must reuse the exact request_id");
  assert.equal(otherRewardId, "req-2");

  tracker.clear("reward-a");
  assert.equal(tracker.getOrCreateRequestId("reward-a"), "req-3");

  const guard = createSingleFlightGuard();
  let executions = 0;
  const [r1, r2] = await Promise.all([
    guard.run(async () => {
      executions += 1;
      await new Promise((r) => setTimeout(r, 15));
      return "ok";
    }),
    guard.run(async () => {
      executions += 1;
      return "duplicate";
    }),
  ]);
  assert.equal(executions, 1, "concurrent double-tap must execute only once");
  assert.equal(r1, "ok");
  assert.equal(r2, undefined);

  assert.equal(hasActivePendingRedemption([{ status: "confirmed" }]), false);
  assert.equal(hasActivePendingRedemption([{ status: "PENDING" }]), true);

  assert.equal(
    canRequestRewardRedemption({ balance: 12, pointsCost: 10, hasPending: false, isSubmitting: false }),
    true,
  );
  assert.equal(
    canRequestRewardRedemption({ balance: 12, pointsCost: 10, hasPending: true, isSubmitting: false }),
    false,
    "must block new redemption request when a pending redemption already exists",
  );
  assert.equal(
    canRequestRewardRedemption({ balance: 9, pointsCost: 10, hasPending: false, isSubmitting: false }),
    false,
    "must block redemption below 10 points",
  );
});

test("/staff and /owner mobile v3 upgrades preserve QR contracts, test IDs, and mobile docks", () => {
  const staff = readProjectFile("src/app/staff/page.tsx");
  const owner = readProjectFile("src/app/owner/page.tsx");
  const pos = readProjectFile("src/components/brand/product-sales.tsx");

  assert.match(staff, /JAGUAR1:/, "staff counter must preserve JAGUAR1: QR token lookup");
  assert.match(staff, /v3-ops-tabstrip/, "staff must use horizontal v3 tabstrip");
  assert.match(staff, /data-testid="staff-dock-scan"/, "staff mobile dock must expose 1-tap QR scan action");
  assert.match(staff, /data-testid="staff-scanner-viewfinder"/, "staff QR camera must use v3 viewfinder");
  assert.match(staff, /data-testid="staff-tab-product-sales"/, "staff product sales testId must remain intact");

  assert.match(owner, /v3-ops-tabstrip/, "owner must use horizontal v3 tabstrip");
  assert.match(owner, /v3-kpi-hero/, "owner reports must feature Today live pulse hero card");
  assert.match(owner, /data-testid=\{`owner-tab-\$\{t\.id\}`\}/, "owner tab testIds must remain intact");
  assert.match(owner, /data-testid="button-export-sales-csv"/, "owner CSV export testId must remain intact");

  assert.match(pos, /data-testid="pos-floating-cart-bar"/, "POS must include sticky mobile cart bar");
});
