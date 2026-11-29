import {
  App,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps/app-with-deps";
import type {
  ChecklistCategory,
  ChecklistItem,
  ChecklistStatus,
  ReleaseChecklistSnapshot,
} from "../src/checklist-store.js";

export type { ChecklistCategory, ChecklistItem, ChecklistStatus, ReleaseChecklistSnapshot };

export function extractSnapshot(result: unknown): ReleaseChecklistSnapshot | null {
  if (!result || typeof result !== "object") return null;
  const sc = (result as { structuredContent?: unknown }).structuredContent;
  if (
    sc &&
    typeof sc === "object" &&
    "releaseId" in sc &&
    "items" in sc &&
    "summary" in sc &&
    Array.isArray((sc as { items: unknown }).items)
  ) {
    return sc as ReleaseChecklistSnapshot;
  }
  return null;
}

export function bindHostTheme(app: App) {
  const applyCtx = (ctx: ReturnType<App["getHostContext"]>) => {
    if (!ctx) return;
    if (ctx.theme) applyDocumentTheme(ctx.theme);
    if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
    if (ctx.styles?.css?.fonts) applyHostFonts(ctx.styles.css.fonts);
    if (ctx.safeAreaInsets) {
      const { top, right, bottom, left } = ctx.safeAreaInsets;
      document.body.style.padding = `${top}px ${right}px ${bottom}px ${left}px`;
    }
  };

  app.onhostcontextchanged = (ctx) => applyCtx(ctx);
  return () => applyCtx(app.getHostContext());
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export const STATUS_LABELS: Record<ChecklistStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  blocked: "Blocked",
  done: "Done",
};

export const CATEGORY_LABELS: Record<ChecklistCategory, string> = {
  security: "Security",
  qa: "QA",
  infra: "Infra",
  comms: "Comms",
};
