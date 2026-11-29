import test from "node:test";
import assert from "node:assert/strict";
import { MENU, cartTotal, lineTotal } from "./menu-data.ts";

test("superboof 3G promo = 100฿, remainder at unit price", () => {
  const sb = MENU.find((m) => m.id === "cannabis-superboof")!;
  assert.equal(lineTotal(sb, 3), 100);
  assert.equal(lineTotal(sb, 4), 140);
  assert.equal(lineTotal(sb, 2), 80);
});
test("cart total sums lines", () => {
  assert.equal(cartTotal({ "kratom-red": 2, "cannabis-mochi": 1 }), 125);
  assert.equal(cartTotal({}), 0);
});
