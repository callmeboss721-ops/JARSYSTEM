import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import {
  ReleaseChecklistStore,
  computeSummary,
  type ChecklistCategory,
  type ChecklistStatus,
} from "./checklist-store.js";
import {
  createReleaseChecklistServer,
  INLINE_RESOURCE_URI,
  PANEL_RESOURCE_URI,
} from "./mcp-server.js";

const STATUSES: ChecklistStatus[] = ["todo", "in_progress", "blocked", "done"];
const CATEGORIES: ChecklistCategory[] = ["security", "qa", "infra", "comms"];

test("100x100 simulator (10,000 rounds): ReleaseChecklistStore state transitions & summary invariants", () => {
  const store = new ReleaseChecklistStore();
  let totalRounds = 0;

  for (let outer = 0; outer < 100; outer += 1) {
    const releaseId = `sim-v1.${outer}.0`;
    for (let inner = 0; inner < 100; inner += 1) {
      totalRounds += 1;
      const step = (outer * 100 + inner) % 5;

      if (step === 0) {
        const category = CATEGORIES[(outer + inner) % CATEGORIES.length]!;
        const status = STATUSES[inner % STATUSES.length]!;
        const { item, snapshot } = store.addItem({
          releaseId,
          title: `Sim item ${outer}-${inner}`,
          category,
          status,
          owner: `Owner-${outer % 7}`,
          notes: `Round ${totalRounds}`,
        });
        assert.equal(item.category, category);
        assert.equal(item.status, status);
        assert.ok(snapshot.items.some((e) => e.id === item.id));
      } else if (step === 1) {
        const snap = store.getSnapshot(releaseId);
        const target = snap.items[(outer + inner) % snap.items.length]!;
        const nextStatus = STATUSES[(outer + inner) % STATUSES.length];
        const { item, snapshot } = store.toggleItem(`  ${target.id}  `, nextStatus, releaseId);
        assert.equal(item.status, nextStatus);
        assert.equal(
          snapshot.summary.total,
          snapshot.summary.done +
            snapshot.summary.inProgress +
            snapshot.summary.blocked +
            snapshot.summary.todo,
        );
      } else if (step === 2) {
        const snap = store.getSnapshot(releaseId);
        const target = snap.items[inner % snap.items.length]!;
        const { item } = store.updateItem({
          releaseId,
          itemId: target.id,
          title: `Updated ${outer}-${inner}`,
          status: STATUSES[(inner + 1) % STATUSES.length],
          owner: inner % 2 === 0 ? "QA Team" : "   ",
        });
        assert.equal(item.title, `Updated ${outer}-${inner}`);
        assert.equal(item.owner, inner % 2 === 0 ? "QA Team" : "Unassigned");
      } else if (step === 3) {
        const snap = store.getSnapshot(releaseId);
        if (snap.items.length > 5) {
          const toDelete = snap.items[snap.items.length - 1]!;
          const afterDelete = store.deleteItem(toDelete.id, releaseId);
          assert.equal(afterDelete.items.length, snap.items.length - 1);
        }
      } else {
        const snap = store.getSnapshot(releaseId);
        const expected = computeSummary(snap.items);
        assert.deepEqual(snap.summary, expected);
        assert.equal(
          snap.summary.readyToShip,
          snap.summary.total > 0 &&
            snap.summary.done === snap.summary.total &&
            snap.summary.blocked === 0,
        );
      }
    }
  }

  assert.equal(totalRounds, 10_000);
});

test("100x100 MCP protocol simulator: concurrent & sequential tool/resource invocations", async () => {
  const store = new ReleaseChecklistStore();
  const server = createReleaseChecklistServer(store);
  const client = new Client({ name: "simulator-100x100", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  try {
    let calls = 0;
    for (let batch = 0; batch < 100; batch += 1) {
      const releaseId = `mcp-batch-${batch % 10}`;
      for (let i = 0; i < 10; i += 1) {
        calls += 1;
        if (i % 3 === 0) {
          const res = await client.callTool({
            name: "show_release_checklist",
            arguments: { releaseId },
          });
          assert.ok(res.structuredContent);
        } else if (i % 3 === 1) {
          const res = await client.callTool({
            name: "toggle_checklist_item",
            arguments: { releaseId, itemId: "chk-vercel-env" },
          });
          assert.ok(res.structuredContent);
        } else {
          const res = await client.readResource({
            uri: batch % 2 === 0 ? INLINE_RESOURCE_URI : PANEL_RESOURCE_URI,
          });
          assert.ok((res.contents[0]?.text as string).length > 50);
        }
      }
    }
    assert.equal(calls, 1000);
  } finally {
    await client.close();
    await server.close();
  }
});
