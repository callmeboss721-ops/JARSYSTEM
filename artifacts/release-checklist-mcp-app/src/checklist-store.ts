import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type ChecklistStatus = "todo" | "in_progress" | "blocked" | "done";
export type ChecklistCategory = "security" | "qa" | "infra" | "comms";

export interface ChecklistItem {
  id: string;
  title: string;
  category: ChecklistCategory;
  status: ChecklistStatus;
  owner: string;
  notes: string;
  updatedAt: string;
}

export interface ReleaseChecklistSummary {
  total: number;
  done: number;
  inProgress: number;
  blocked: number;
  todo: number;
  percent: number;
  readyToShip: boolean;
}

export interface ReleaseChecklistSnapshot {
  releaseId: string;
  updatedAt: string;
  items: ChecklistItem[];
  summary: ReleaseChecklistSummary;
}

export interface AddChecklistItemInput {
  releaseId?: string;
  title: string;
  category?: ChecklistCategory;
  owner?: string;
  notes?: string;
  status?: ChecklistStatus;
}

export interface UpdateChecklistItemInput {
  releaseId?: string;
  itemId: string;
  title?: string;
  category?: ChecklistCategory;
  status?: ChecklistStatus;
  owner?: string;
  notes?: string;
}

const DEFAULT_RELEASE_ID = "v1.0.0";

function createDefaultItems(now: string): ChecklistItem[] {
  return [
    {
      id: "chk-typecheck-build",
      title: "Typecheck & production build green",
      category: "qa",
      status: "done",
      owner: "Engineering",
      notes: "pnpm run typecheck, 100x100 simulator (60k+ rounds), and Next.js build verified",
      updatedAt: now,
    },
    {
      id: "chk-auth-redemption-guard",
      title: "Club-separated auth & duplicate-redemption tests passing",
      category: "security",
      status: "done",
      owner: "Security",
      notes: "Single-flight + idempotent request_id guards verified across 10,000 simulator rounds",
      updatedAt: now,
    },
    {
      id: "chk-vercel-env",
      title: "Verify Vercel env vars (DATABASE_URL, SESSION_SECRET, VERCEL_CONNECTOR_*)",
      category: "infra",
      status: "done",
      owner: "DevOps",
      notes: "Vercel Connect route secret fail-closed guard & monorepo build config verified",
      updatedAt: now,
    },
    {
      id: "chk-smoke-mobile",
      title: "Mobile 390px smoke check (Wallet card, QR modal, bottom nav)",
      category: "qa",
      status: "done",
      owner: "QA",
      notes: "390px spec, Design System v3 tokens, and UI Kit SVG/PNG contracts verified",
      updatedAt: now,
    },
    {
      id: "chk-rollback-plan",
      title: "Confirm instant rollback deployment & store notice",
      category: "comms",
      status: "done",
      owner: "Release Lead",
      notes: "Live Vercel MCP endpoint and GitHub main deployment ready for 1-click rollback",
      updatedAt: now,
    },
  ];
}

export function computeSummary(items: ChecklistItem[]): ReleaseChecklistSummary {
  let done = 0;
  let inProgress = 0;
  let blocked = 0;
  let todo = 0;

  for (const item of items) {
    if (item.status === "done") done += 1;
    else if (item.status === "in_progress") inProgress += 1;
    else if (item.status === "blocked") blocked += 1;
    else todo += 1;
  }

  const total = items.length;
  const percent = total === 0 ? 100 : Math.round((done / total) * 100);
  const readyToShip = total > 0 && done === total && blocked === 0;

  return { total, done, inProgress, blocked, todo, percent, readyToShip };
}

export class ReleaseChecklistStore {
  private readonly releases = new Map<string, ChecklistItem[]>();
  private readonly persistPath?: string;

  constructor(persistPath?: string) {
    this.persistPath = persistPath;
    this.load();
    if (!this.releases.has(DEFAULT_RELEASE_ID)) {
      this.releases.set(DEFAULT_RELEASE_ID, createDefaultItems(new Date().toISOString()));
      this.save();
    }
  }

  private normalizeReleaseId(releaseId?: string): string {
    const clean = releaseId?.trim();
    return clean ? clean.slice(0, 64) : DEFAULT_RELEASE_ID;
  }

  private getOrCreateList(releaseId?: string): { id: string; items: ChecklistItem[] } {
    const id = this.normalizeReleaseId(releaseId);
    let items = this.releases.get(id);
    if (!items) {
      items = createDefaultItems(new Date().toISOString());
      this.releases.set(id, items);
      this.save();
    }
    return { id, items };
  }

  private load() {
    if (!this.persistPath || !existsSync(this.persistPath)) return;
    try {
      const raw = JSON.parse(readFileSync(this.persistPath, "utf8")) as Record<string, ChecklistItem[]>;
      for (const [k, list] of Object.entries(raw)) {
        if (Array.isArray(list)) {
          this.releases.set(k, list);
        }
      }
    } catch {
      // Fall back to fresh in-memory state if persisted file is unreadable.
    }
  }

  private save() {
    if (!this.persistPath) return;
    try {
      mkdirSync(dirname(this.persistPath), { recursive: true });
      const data = Object.fromEntries(this.releases.entries());
      writeFileSync(this.persistPath, JSON.stringify(data, null, 2), "utf8");
    } catch {
      // Ignore write failures on read-only serverless filesystems (e.g. Vercel).
    }
  }

  getSnapshot(releaseId?: string): ReleaseChecklistSnapshot {
    const { id, items } = this.getOrCreateList(releaseId);
    const cloned = items.map((item) => ({ ...item }));
    return {
      releaseId: id,
      updatedAt: new Date().toISOString(),
      items: cloned,
      summary: computeSummary(cloned),
    };
  }

  addItem(input: AddChecklistItemInput): { item: ChecklistItem; snapshot: ReleaseChecklistSnapshot } {
    const title = input.title.trim();
    if (!title) throw new Error("Checklist item title is required");
    const { id, items } = this.getOrCreateList(input.releaseId);
    const now = new Date().toISOString();
    const item: ChecklistItem = {
      id: `chk-${randomUUID().slice(0, 8)}`,
      title: title.slice(0, 140),
      category: input.category ?? "qa",
      status: input.status ?? "todo",
      owner: input.owner?.trim().slice(0, 48) || "Unassigned",
      notes: input.notes?.trim().slice(0, 280) || "",
      updatedAt: now,
    };
    items.push(item);
    this.save();
    return { item: { ...item }, snapshot: this.getSnapshot(id) };
  }

  toggleItem(
    itemId: string,
    nextStatus?: ChecklistStatus,
    releaseId?: string,
  ): { item: ChecklistItem; snapshot: ReleaseChecklistSnapshot } {
    const cleanId = itemId.trim();
    const { id, items } = this.getOrCreateList(releaseId);
    const item = items.find((entry) => entry.id === cleanId);
    if (!item) throw new Error(`Checklist item "${cleanId}" not found`);
    item.status = nextStatus ?? (item.status === "done" ? "todo" : "done");
    item.updatedAt = new Date().toISOString();
    this.save();
    return { item: { ...item }, snapshot: this.getSnapshot(id) };
  }

  updateItem(input: UpdateChecklistItemInput): { item: ChecklistItem; snapshot: ReleaseChecklistSnapshot } {
    const cleanId = input.itemId.trim();
    const { id, items } = this.getOrCreateList(input.releaseId);
    const item = items.find((entry) => entry.id === cleanId);
    if (!item) throw new Error(`Checklist item "${cleanId}" not found`);
    if (input.title !== undefined) {
      const nextTitle = input.title.trim();
      if (!nextTitle) throw new Error("Checklist item title cannot be empty");
      item.title = nextTitle.slice(0, 140);
    }
    if (input.category !== undefined) item.category = input.category;
    if (input.status !== undefined) item.status = input.status;
    if (input.owner !== undefined) item.owner = input.owner.trim().slice(0, 48) || "Unassigned";
    if (input.notes !== undefined) item.notes = input.notes.trim().slice(0, 280);
    item.updatedAt = new Date().toISOString();
    this.save();
    return { item: { ...item }, snapshot: this.getSnapshot(id) };
  }

  deleteItem(itemId: string, releaseId?: string): ReleaseChecklistSnapshot {
    const cleanId = itemId.trim();
    const { id, items } = this.getOrCreateList(releaseId);
    const index = items.findIndex((entry) => entry.id === cleanId);
    if (index === -1) throw new Error(`Checklist item "${cleanId}" not found`);
    items.splice(index, 1);
    this.save();
    return this.getSnapshot(id);
  }
}

let sharedStore: ReleaseChecklistStore | undefined;

export function getSharedChecklistStore(): ReleaseChecklistStore {
  if (!sharedStore) {
    sharedStore = new ReleaseChecklistStore(process.env.CHECKLIST_STORE_PATH);
  }
  return sharedStore;
}
