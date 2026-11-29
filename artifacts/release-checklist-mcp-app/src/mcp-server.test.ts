import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { ReleaseChecklistStore } from "./checklist-store.ts";
import {
  createReleaseChecklistServer,
  INLINE_RESOURCE_URI,
  PANEL_RESOURCE_URI,
} from "./mcp-server.ts";

test("MCP App server registers inline & side-panel UI resources and interactive checklist tools", async () => {
  const store = new ReleaseChecklistStore();
  const server = createReleaseChecklistServer(store);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);

  try {
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);
    assert.ok(names.includes("show_release_checklist"));
    assert.ok(names.includes("open_release_board"));
    assert.ok(names.includes("toggle_checklist_item"));
    assert.ok(names.includes("add_checklist_item"));
    assert.ok(names.includes("update_checklist_item"));
    assert.ok(names.includes("delete_checklist_item"));

    const { resources } = await client.listResources();
    const uris = resources.map((r) => r.uri);
    assert.ok(uris.includes(INLINE_RESOURCE_URI));
    assert.ok(uris.includes(PANEL_RESOURCE_URI));

    const inlineRes = await client.readResource({ uri: INLINE_RESOURCE_URI });
    assert.equal(inlineRes.contents[0]?.mimeType, RESOURCE_MIME_TYPE);

    const panelRes = await client.readResource({ uri: PANEL_RESOURCE_URI });
    assert.equal(panelRes.contents[0]?.mimeType, RESOURCE_MIME_TYPE);

    const addResult = await client.callTool({
      name: "add_checklist_item",
      arguments: {
        releaseId: "v1.2.0",
        title: "Verify Vercel Connect secrets",
        category: "security",
        owner: "Platform",
      },
    });
    const sc = addResult.structuredContent as {
      releaseId: string;
      items: Array<{ id: string; title: string; status: string }>;
    };
    assert.equal(sc.releaseId, "v1.2.0");
    const added = sc.items.find((i) => i.title === "Verify Vercel Connect secrets");
    assert.ok(added);

    const toggleResult = await client.callTool({
      name: "toggle_checklist_item",
      arguments: { releaseId: "v1.2.0", itemId: added.id, status: "done" },
    });
    const toggledSc = toggleResult.structuredContent as {
      items: Array<{ id: string; status: string }>;
    };
    assert.equal(toggledSc.items.find((i) => i.id === added.id)?.status, "done");
  } finally {
    await client.close();
    await server.close();
  }
});
