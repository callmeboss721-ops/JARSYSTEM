import assert from "node:assert/strict";
import test from "node:test";
const { calculateCarryPoints, calculateCumulativePointDelta } = await import(
  new URL("./points-policy.ts", import.meta.url).href
);
const {
  calculateStockDeduction,
  getBangkokBusinessDate,
  normalizeQuickSaleItems,
  validateBusinessDate,
} = await import(new URL("./product-sales-rules.ts", import.meta.url).href);

const PRODUCT_IDS = Array.from(
  { length: 20 },
  (_, i) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
);

test("100x100 simulator (10,000 rounds): loyalty carry-points & cumulative delta invariants", () => {
  let rounds = 0;
  let runningTotal = 0;
  let remainder = 0;
  let accumulatedPoints = 0;

  for (let outer = 0; outer < 100; outer += 1) {
    for (let inner = 0; inner < 100; inner += 1) {
      rounds += 1;
      const spend = ((outer * 37 + inner * 13) % 450) + 10;
      const prevTotal = runningTotal;
      const nextTotal = prevTotal + spend;

      const carry = calculateCarryPoints(remainder, spend, 100);
      const delta = calculateCumulativePointDelta(prevTotal, nextTotal, 100);

      assert.equal(
        carry.points,
        delta,
        `round ${rounds}: carry points (${carry.points}) must match cumulative delta (${delta})`,
      );
      assert.ok(carry.remainder >= 0 && carry.remainder < 100);

      remainder = carry.remainder;
      runningTotal = nextTotal;
      accumulatedPoints += carry.points;

      assert.equal(accumulatedPoints, Math.floor(runningTotal / 100));
      assert.equal(remainder, runningTotal % 100);
    }
  }

  assert.equal(rounds, 10_000);
});

test("100x100 simulator (10,000 rounds): POS stock deductions, cart normalization, and Bangkok business dates", () => {
  let rounds = 0;
  const baseEpoch = Date.parse("2026-01-01T00:00:00.000Z");

  for (let outer = 0; outer < 100; outer += 1) {
    for (let inner = 0; inner < 100; inner += 1) {
      rounds += 1;
      const stock = inner % 5 === 0 ? null : (outer * 3) % 150;
      const sold = ((outer + inner) % 120) + 1;

      const deduction = calculateStockDeduction(stock, sold);
      if (stock === null) {
        assert.equal(deduction.tracked, false);
        assert.equal(deduction.newQuantity, null);
        assert.equal(deduction.deductedQuantity, 0);
        assert.equal(deduction.shortageQuantity, 0);
      } else {
        assert.equal(deduction.tracked, true);
        assert.ok((deduction.newQuantity ?? -1) >= 0, "inventory must never go negative");
        assert.equal(deduction.deductedQuantity + deduction.shortageQuantity, sold);
        assert.equal((deduction.newQuantity ?? 0) + deduction.deductedQuantity, stock);
      }

      const p1 = PRODUCT_IDS[outer % PRODUCT_IDS.length]!;
      const p2 = PRODUCT_IDS[(outer + 1) % PRODUCT_IDS.length]!;
      const q1 = (inner % 50) + 1;
      const q2 = (outer % 50) + 1;
      const normalized = normalizeQuickSaleItems([
        { product_id: p2, quantity: q2 },
        { product_id: p1, quantity: q1 },
        { product_id: p2, quantity: 1 },
      ]);
      assert.equal(normalized.length, 2);
      const totalNormalized = normalized.reduce(
        (s: number, item: { quantity: number }) => s + item.quantity,
        0,
      );
      assert.equal(totalNormalized, q1 + q2 + 1);

      const sampleDate = new Date(baseEpoch + rounds * 3600 * 1000);
      const bkkDate = getBangkokBusinessDate(sampleDate);
      assert.equal(validateBusinessDate(bkkDate), bkkDate);
    }
  }

  assert.equal(rounds, 10_000);
});
