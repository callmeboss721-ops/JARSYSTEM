import test from "node:test";
import assert from "node:assert/strict";
import { ReleaseChecklistStore, computeSummary } from "./checklist-store.ts";

test("store initializes default v1.0.0 release and computes readiness summary", () => {
  const store = new ReleaseChecklistStore();
  const snap = store.getSnapshot();
  assert.equal(snap.releaseId, "v1.0.0");
  assert.ok(snap.items.length >= 4);
  assert.equal(snap.summary.readyToShip, true);
  assert.equal(snap.summary.percent, 100);
  assert.equal(snap.summary.total, snap.items.length);
});

test("store supports add, toggle, update, and delete with readyToShip verdict", () => {
  const store = new ReleaseChecklistStore();
  const { item, snapshot: afterAdd } = store.addItem({
    releaseId: "v2.0.0",
    title: "Verify Vercel production domain",
    category: "infra",
    owner: "Ops",
  });
  assert.ok(afterAdd.items.some((entry) => entry.id === item.id));

  const { snapshot: afterToggle } = store.toggleItem(item.id, "blocked", "v2.0.0");
  assert.equal(afterToggle.summary.blocked, 1);
  assert.equal(afterToggle.summary.readyToShip, false);

  // Mark all items done
  for (const entry of afterToggle.items) {
    store.updateItem({ releaseId: "v2.0.0", itemId: entry.id, status: "done" });
  }
  const readySnap = store.getSnapshot("v2.0.0");
  assert.equal(readySnap.summary.readyToShip, true);
  assert.equal(readySnap.summary.percent, 100);

  const afterDelete = store.deleteItem(item.id, "v2.0.0");
  assert.equal(afterDelete.items.some((entry) => entry.id === item.id), false);
  assert.equal(computeSummary([]).readyToShip, false);
});
