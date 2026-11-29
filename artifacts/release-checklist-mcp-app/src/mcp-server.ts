import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  RESOURCE_MIME_TYPE,
  registerAppResource,
  registerAppTool,
} from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import {
  getSharedChecklistStore,
  type ReleaseChecklistSnapshot,
  type ReleaseChecklistStore,
} from "./checklist-store.js";

export const INLINE_RESOURCE_URI = "ui://release-checklist/inline.html";
export const PANEL_RESOURCE_URI = "ui://release-checklist/panel.html";

const statusSchema = z.enum(["todo", "in_progress", "blocked", "done"]);
const categorySchema = z.enum(["security", "qa", "infra", "comms"]);

const releaseScopeSchema = z.object({
  releaseId: z.string().optional().describe("Release identifier, e.g. v1.0.0"),
});

const toggleItemSchema = z.object({
  itemId: z.string().describe("Checklist item ID"),
  status: statusSchema.optional().describe("Optional explicit status"),
  releaseId: z.string().optional().describe("Release identifier, e.g. v1.0.0"),
});

const addItemSchema = z.object({
  title: z.string().min(1).describe("Checklist item title"),
  category: categorySchema.optional().describe("Item category"),
  owner: z.string().optional().describe("Responsible owner or team"),
  notes: z.string().optional().describe("Verification notes or links"),
  status: statusSchema.optional().describe("Initial status"),
  releaseId: z.string().optional().describe("Release identifier, e.g. v1.0.0"),
});

const updateItemSchema = z.object({
  itemId: z.string().describe("Checklist item ID"),
  title: z.string().optional(),
  category: categorySchema.optional(),
  status: statusSchema.optional(),
  owner: z.string().optional(),
  notes: z.string().optional(),
  releaseId: z.string().optional(),
});

const deleteItemSchema = z.object({
  itemId: z.string().describe("Checklist item ID"),
  releaseId: z.string().optional(),
});

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadUiHtml(filename: "inline.html" | "panel.html"): string {
  const candidates = [
    resolve(__dirname, "ui", filename),
    resolve(__dirname, "../dist/ui", filename),
    resolve(process.cwd(), "dist/ui", filename),
    resolve(process.cwd(), "artifacts/release-checklist-mcp-app/dist/ui", filename),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return readFileSync(candidate, "utf8");
    }
  }

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Release Checklist MCP App</title></head>
<body style="font-family:system-ui,sans-serif;padding:16px">
  <p>UI bundle (${filename}) not built yet. Run <code>pnpm run build:ui</code>.</p>
</body>
</html>`;
}

function formatTextSummary(snapshot: ReleaseChecklistSnapshot): string {
  const { releaseId, summary, items } = snapshot;
  const statusLine = summary.readyToShip
    ? `Release ${releaseId}: READY TO SHIP (${summary.done}/${summary.total} done)`
    : `Release ${releaseId}: ${summary.percent}% complete (${summary.done}/${summary.total} done, ${summary.inProgress} in progress, ${summary.blocked} blocked, ${summary.todo} todo)`;

  const lines = items.map(
    (item) => `- [${item.status}] (${item.category}) ${item.title} — ${item.owner} (${item.id})`,
  );
  return [statusLine, ...lines].join("\n");
}

function buildToolResult(snapshot: ReleaseChecklistSnapshot) {
  return {
    content: [{ type: "text" as const, text: formatTextSummary(snapshot) }],
    structuredContent: snapshot as unknown as Record<string, unknown>,
  };
}

export function createReleaseChecklistServer(
  store: ReleaseChecklistStore = getSharedChecklistStore(),
): McpServer {
  const server = new McpServer({
    name: "release-checklist-mcp-app",
    version: "1.0.0",
  });

  // Register inline chat widget resource
  registerAppResource(
    server,
    "Release Checklist Inline Widget",
    INLINE_RESOURCE_URI,
    {},
    async () => ({
      contents: [
        {
          uri: INLINE_RESOURCE_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: loadUiHtml("inline.html"),
        },
      ],
    }),
  );

  // Register side panel board resource
  registerAppResource(
    server,
    "Release Checklist Side Panel Board",
    PANEL_RESOURCE_URI,
    {},
    async () => ({
      contents: [
        {
          uri: PANEL_RESOURCE_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: loadUiHtml("panel.html"),
        },
      ],
    }),
  );

  registerAppTool(
    server,
    "show_release_checklist",
    {
      title: "Show Release Checklist (Inline)",
      description:
        "Display the release checklist inline in chat with live readiness progress and quick toggle controls.",
      inputSchema: releaseScopeSchema,
      _meta: {
        ui: {
          resourceUri: INLINE_RESOURCE_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async (args: z.infer<typeof releaseScopeSchema>) =>
      buildToolResult(store.getSnapshot(args.releaseId)),
  );

  registerAppTool(
    server,
    "open_release_board",
    {
      title: "Open Release Board (Side Panel)",
      description:
        "Open the full interactive release checklist Kanban board in a side panel with category filters, owner notes, and status columns.",
      inputSchema: releaseScopeSchema,
      _meta: {
        ui: {
          resourceUri: PANEL_RESOURCE_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async (args: z.infer<typeof releaseScopeSchema>) =>
      buildToolResult(store.getSnapshot(args.releaseId)),
  );

  registerAppTool(
    server,
    "toggle_checklist_item",
    {
      title: "Toggle Checklist Item",
      description:
        "Toggle a release checklist item between done and todo, or set an explicit status.",
      inputSchema: toggleItemSchema,
      _meta: {
        ui: {
          resourceUri: INLINE_RESOURCE_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async (args: z.infer<typeof toggleItemSchema>) => {
      const { snapshot } = store.toggleItem(args.itemId, args.status, args.releaseId);
      return buildToolResult(snapshot);
    },
  );

  registerAppTool(
    server,
    "add_checklist_item",
    {
      title: "Add Checklist Item",
      description: "Add a new item to the release checklist.",
      inputSchema: addItemSchema,
      _meta: {
        ui: {
          resourceUri: INLINE_RESOURCE_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async (args: z.infer<typeof addItemSchema>) => {
      const { snapshot } = store.addItem(args);
      return buildToolResult(snapshot);
    },
  );

  registerAppTool(
    server,
    "update_checklist_item",
    {
      title: "Update Checklist Item",
      description: "Update status, category, owner, title, or notes for a release checklist item.",
      inputSchema: updateItemSchema,
      _meta: {
        ui: {
          resourceUri: PANEL_RESOURCE_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async (args: z.infer<typeof updateItemSchema>) => {
      const { snapshot } = store.updateItem(args);
      return buildToolResult(snapshot);
    },
  );

  registerAppTool(
    server,
    "delete_checklist_item",
    {
      title: "Delete Checklist Item",
      description: "Remove a checklist item from the release board.",
      inputSchema: deleteItemSchema,
      _meta: {
        ui: {
          resourceUri: PANEL_RESOURCE_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async (args: z.infer<typeof deleteItemSchema>) => {
      const snapshot = store.deleteItem(args.itemId, args.releaseId);
      return buildToolResult(snapshot);
    },
  );

  return server;
}
