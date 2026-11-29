import { App } from "@modelcontextprotocol/ext-apps/app-with-deps";
import {
  bindHostTheme,
  CATEGORY_LABELS,
  escapeHtml,
  extractSnapshot,
  STATUS_LABELS,
  type ChecklistCategory,
  type ChecklistStatus,
  type ReleaseChecklistSnapshot,
} from "./shared.js";

const root = document.getElementById("board")!;
const app = new App({ name: "release-checklist-panel", version: "1.0.0" });
const syncHostTheme = bindHostTheme(app);

const COLUMNS: ChecklistStatus[] = ["todo", "in_progress", "blocked", "done"];
const CATEGORIES: Array<"all" | ChecklistCategory> = ["all", "security", "qa", "infra", "comms"];

let snapshot: ReleaseChecklistSnapshot | null = null;
let activeCategory: "all" | ChecklistCategory = "all";
let busy = false;
let errorMsg = "";

function render() {
  if (!snapshot) {
    root.innerHTML = `<p style="font-size:13px;color:var(--muted)">Waiting for board data...</p>`;
    return;
  }

  const { releaseId, summary, items } = snapshot;
  const filtered =
    activeCategory === "all"
      ? items
      : items.filter((item) => item.category === activeCategory);

  const filterHtml = CATEGORIES.map((cat) => {
    const label = cat === "all" ? "All" : CATEGORY_LABELS[cat];
    return `<button type="button" class="chip ${activeCategory === cat ? "active" : ""}" data-filter="${cat}">${label}</button>`;
  }).join("");

  const columnsHtml = COLUMNS.map((status) => {
    const colItems = filtered.filter((item) => item.status === status);
    const cardsHtml = colItems.length
      ? colItems
          .map((item) => {
            const moveBtns = COLUMNS.filter((next) => next !== status)
              .map(
                (next) =>
                  `<button type="button" class="mini-btn" data-move="${next}" data-id="${escapeHtml(item.id)}" ${busy ? "disabled" : ""}>→ ${STATUS_LABELS[next]}</button>`,
              )
              .join("");

            return `
              <article class="item-card">
                <div class="item-title">${escapeHtml(item.title)}</div>
                ${item.notes ? `<p class="item-notes">${escapeHtml(item.notes)}</p>` : ""}
                <div class="item-meta">
                  <span>${escapeHtml(CATEGORY_LABELS[item.category])}</span>
                  <span>${escapeHtml(item.owner)}</span>
                </div>
                <div class="item-actions">
                  ${moveBtns}
                  <button type="button" class="mini-btn danger" data-delete="${escapeHtml(item.id)}" ${busy ? "disabled" : ""}>Delete</button>
                </div>
              </article>`;
          })
          .join("")
      : `<p style="font-size:12px;color:var(--muted)">No items</p>`;

    return `
      <section class="col" data-col="${status}" aria-label="${STATUS_LABELS[status]}">
        <div class="col-head">
          <span>${STATUS_LABELS[status]}</span>
          <span>${colItems.length}</span>
        </div>
        ${cardsHtml}
      </section>`;
  }).join("");

  root.innerHTML = `
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span class="badge">${escapeHtml(releaseId)}</span>
        <strong style="font-size:16px">Release Board</strong>
        <span style="font-size:12px;color:var(--muted)">${summary.done}/${summary.total} done (${summary.percent}%)</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" id="share-btn" ${busy ? "disabled" : ""}>Share Readiness in Chat</button>
      </div>
    </header>

    <div class="filters" role="tablist" aria-label="Filter by category">${filterHtml}</div>

    <div class="columns">${columnsHtml}</div>

    <form class="add-panel" id="panel-add-form">
      <input type="text" id="p-title" placeholder="New checklist item title..." maxlength="140" required ${busy ? "disabled" : ""} />
      <select id="p-category" ${busy ? "disabled" : ""}>
        <option value="qa">QA</option>
        <option value="security">Security</option>
        <option value="infra">Infra</option>
        <option value="comms">Comms</option>
      </select>
      <input type="text" id="p-owner" placeholder="Owner (e.g. DevOps)" maxlength="48" ${busy ? "disabled" : ""} />
      <input type="text" id="p-notes" placeholder="Notes / verification link" maxlength="280" ${busy ? "disabled" : ""} />
      <button type="submit" class="btn" ${busy ? "disabled" : ""}>+ Add Item</button>
    </form>

    ${errorMsg ? `<p class="error" role="alert">${escapeHtml(errorMsg)}</p>` : ""}
  `;

  root.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = (btn.dataset.filter as "all" | ChecklistCategory) ?? "all";
      render();
    });
  });

  root.querySelectorAll<HTMLButtonElement>("[data-move]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!snapshot || !btn.dataset.id || !btn.dataset.move) return;
      await runTool("update_checklist_item", {
        itemId: btn.dataset.id,
        status: btn.dataset.move,
        releaseId: snapshot.releaseId,
      });
    });
  });

  root.querySelectorAll<HTMLButtonElement>("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!snapshot || !btn.dataset.delete) return;
      await runTool("delete_checklist_item", {
        itemId: btn.dataset.delete,
        releaseId: snapshot.releaseId,
      });
    });
  });

  root.querySelector<HTMLFormElement>("#panel-add-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!snapshot) return;
    const title = root.querySelector<HTMLInputElement>("#p-title")?.value.trim();
    const category = root.querySelector<HTMLSelectElement>("#p-category")?.value;
    const owner = root.querySelector<HTMLInputElement>("#p-owner")?.value.trim();
    const notes = root.querySelector<HTMLInputElement>("#p-notes")?.value.trim();
    if (!title) return;
    await runTool("add_checklist_item", {
      title,
      category,
      owner: owner || undefined,
      notes: notes || undefined,
      releaseId: snapshot.releaseId,
    });
  });

  root.querySelector("#share-btn")?.addEventListener("click", async () => {
    if (!snapshot) return;
    const { releaseId: rel, summary: s } = snapshot;
    const msg = s.readyToShip
      ? `Release ${rel} board verdict: READY TO SHIP (${s.done}/${s.total} passed).`
      : `Release ${rel} board status: ${s.done}/${s.total} done, ${s.inProgress} in progress, ${s.blocked} blocked, ${s.todo} todo.`;
    try {
      await app.sendMessage({
        role: "user",
        content: [{ type: "text", text: msg }],
      });
    } catch (err) {
      errorMsg = err instanceof Error ? err.message : "Could not send message to host";
      render();
    }
  });
}

async function runTool(name: string, args: Record<string, unknown>) {
  busy = true;
  errorMsg = "";
  render();
  try {
    const result = await app.callServerTool({ name, arguments: args });
    const next = extractSnapshot(result);
    if (next) snapshot = next;
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : "Tool call failed";
  } finally {
    busy = false;
    render();
  }
}

app.ontoolresult = (result) => {
  const next = extractSnapshot(result);
  if (next) {
    snapshot = next;
    render();
  }
};

async function init() {
  await app.connect();
  syncHostTheme();
  if (!snapshot) {
    await runTool("open_release_board", {});
  }
}

void init();
