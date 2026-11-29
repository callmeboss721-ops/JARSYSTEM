import { App } from "@modelcontextprotocol/ext-apps/app-with-deps";
import {
  bindHostTheme,
  CATEGORY_LABELS,
  escapeHtml,
  extractSnapshot,
  STATUS_LABELS,
  type ReleaseChecklistSnapshot,
} from "./shared.js";

const root = document.getElementById("app")!;
const app = new App({ name: "release-checklist-inline", version: "1.0.0" });
const syncHostTheme = bindHostTheme(app);

let snapshot: ReleaseChecklistSnapshot | null = null;
let busy = false;
let errorMsg = "";

function render() {
  if (!snapshot) {
    root.innerHTML = `<p style="font-size:13px;color:var(--muted)">Waiting for checklist data...</p>`;
    return;
  }

  const { releaseId, summary, items } = snapshot;
  const verdictClass = summary.readyToShip
    ? "ready"
    : summary.blocked > 0
      ? "blocked"
      : "pending";
  const verdictText = summary.readyToShip
    ? "Ready to Ship"
    : summary.blocked > 0
      ? `${summary.blocked} Blocked`
      : `${summary.percent}% Complete`;

  const rowsHtml = items
    .map((item) => {
      const done = item.status === "done";
      return `
        <li class="row">
          <button
            type="button"
            class="check-btn"
            data-action="toggle"
            data-id="${escapeHtml(item.id)}"
            data-done="${done}"
            aria-label="Toggle ${escapeHtml(item.title)}"
            ${busy ? "disabled" : ""}
          >${done ? "✓" : ""}</button>
          <div>
            <div class="row-title ${done ? "done" : ""}">${escapeHtml(item.title)}</div>
            <div class="row-meta">${escapeHtml(CATEGORY_LABELS[item.category])} · ${escapeHtml(item.owner)}</div>
          </div>
          <span class="pill" data-status="${escapeHtml(item.status)}">${escapeHtml(STATUS_LABELS[item.status])}</span>
        </li>`;
    })
    .join("");

  root.innerHTML = `
    <div class="header">
      <div class="title-wrap">
        <span class="release-tag">${escapeHtml(releaseId)}</span>
        <strong style="font-size:14px">Release Checklist</strong>
      </div>
      <span class="verdict ${verdictClass}">${escapeHtml(verdictText)}</span>
    </div>
    <div class="progress-track" role="progressbar" aria-valuenow="${summary.percent}" aria-valuemin="0" aria-valuemax="100">
      <div class="progress-fill" style="width:${summary.percent}%"></div>
    </div>
    <div class="stats">
      <span>Done <b>${summary.done}/${summary.total}</b></span>
      <span>In Progress <b>${summary.inProgress}</b></span>
      <span>Blocked <b>${summary.blocked}</b></span>
    </div>
    <ul class="list">${rowsHtml}</ul>
    <form class="add-form" id="add-form">
      <input type="text" id="new-title" placeholder="Add release check item..." maxlength="140" required ${busy ? "disabled" : ""} />
      <button type="submit" class="btn primary" ${busy ? "disabled" : ""}>Add</button>
    </form>
    ${errorMsg ? `<p class="error" role="alert">${escapeHtml(errorMsg)}</p>` : ""}
    <div class="footer">
      <button type="button" class="btn" data-action="open-board" ${busy ? "disabled" : ""}>Open Side Panel Board</button>
      <button type="button" class="btn" data-action="share" ${busy ? "disabled" : ""}>Post Summary to Chat</button>
    </div>
  `;

  root.querySelectorAll<HTMLButtonElement>('[data-action="toggle"]').forEach((btn) => {
    btn.addEventListener("click", async () => {
      const itemId = btn.dataset.id;
      if (!itemId || !snapshot) return;
      await runTool("toggle_checklist_item", {
        itemId,
        releaseId: snapshot.releaseId,
      });
    });
  });

  root.querySelector<HTMLFormElement>("#add-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = root.querySelector<HTMLInputElement>("#new-title");
    const title = input?.value.trim();
    if (!title || !snapshot) return;
    await runTool("add_checklist_item", {
      title,
      releaseId: snapshot.releaseId,
    });
  });

  root.querySelector('[data-action="open-board"]')?.addEventListener("click", async () => {
    if (!snapshot) return;
    try {
      await app.requestDisplayMode({ mode: "fullscreen" });
    } catch {
      // Host may not support fullscreen; fall back to invoking the side panel board tool.
    }
    await runTool("open_release_board", { releaseId: snapshot.releaseId });
  });

  root.querySelector('[data-action="share"]')?.addEventListener("click", async () => {
    if (!snapshot) return;
    const { releaseId: rel, summary: s } = snapshot;
    const msg = s.readyToShip
      ? `Release ${rel} is READY TO SHIP (${s.done}/${s.total} checks passed).`
      : `Release ${rel} is at ${s.percent}% (${s.done}/${s.total} done, ${s.blocked} blocked, ${s.inProgress} in progress).`;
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
    await runTool("show_release_checklist", {});
  }
}

void init();
