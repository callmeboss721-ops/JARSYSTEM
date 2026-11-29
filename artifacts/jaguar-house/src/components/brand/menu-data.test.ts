import test from "node:test";
import assert from "node:assert/strict";
import { MENU, cartTotal, lineTotal, orderSummary, promoSavings } from "./menu-data.ts";

test("superboof 3G promo = 100฿, remainder at unit price", () => {
  const sb = MENU.find((m) => m.id === "cannabis-superboof")!;
  assert.equal(lineTotal(sb, 3), 100);
  assert.equal(lineTotal(sb, 4), 140);
  assert.equal(lineTotal(sb, 2), 80);
  assert.equal(promoSavings({ "cannabis-superboof": 3 }), 20);
  assert.equal(promoSavings({ "cannabis-superboof": 2 }), 0);
});

test("cart total sums lines and orderSummary includes savings line", () => {
  assert.equal(cartTotal({ "kratom-red": 2, "cannabis-mochi": 1 }), 125);
  assert.equal(cartTotal({}), 0);
  const summary = orderSummary({ "cannabis-superboof": 3 });
  assert.match(summary, /ส่วนลดโปร 3G ร้อย: -20฿/);
  assert.match(summary, /รวม 100฿/);
});
