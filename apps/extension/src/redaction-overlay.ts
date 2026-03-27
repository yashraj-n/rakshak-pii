import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";

const STYLES = `
  * { margin: 0; padding: 0; box-sizing: border-box; }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  }

  .card {
    background: #18181b;
    border: 1px solid #27272a;
    border-radius: 10px;
    padding: 16px 18px;
    width: 340px;
    max-width: 90vw;
    max-height: 80vh;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.35);
    color: #e4e4e7;
    display: flex;
    flex-direction: column;
  }

  .header {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 12px;
  }

  .title {
    font-size: 13px;
    font-weight: 600;
    color: #fafafa;
  }

  .count {
    font-size: 11px;
    color: #71717a;
  }

  .entity-list {
    background: #0f0f12;
    border: 1px solid #27272a;
    border-radius: 6px;
    overflow-y: auto;
    max-height: 200px;
    margin-bottom: 14px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    font-size: 12px;
    border-bottom: 1px solid #1e1e22;
  }

  .row:last-child { border-bottom: none; }

  .word {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #fafafa;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 11.5px;
  }

  .label {
    font-size: 10px;
    color: #a1a1aa;
    background: #27272a;
    padding: 1px 6px;
    border-radius: 3px;
    white-space: nowrap;
    text-transform: lowercase;
  }

  .score {
    font-size: 10px;
    color: #71717a;
    white-space: nowrap;
    min-width: 36px;
    text-align: right;
  }

  .actions {
    display: flex;
    gap: 8px;
  }

  .btn {
    flex: 1;
    padding: 7px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    transition: background 0.1s;
  }

  .btn-keep {
    background: #27272a;
    color: #a1a1aa;
  }
  .btn-keep:hover { background: #3f3f46; color: #e4e4e7; }

  .btn-redact {
    background: #b91c1c;
    color: #fafafa;
  }
  .btn-redact:hover { background: #dc2626; }
`;

function entityRow(e: InferenceResponseEntity): string {
  const pct = (e.score * 100).toFixed(0);
  const escaped = e.word.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<div class="row">
    <span class="word" title="${escaped}">${escaped}</span>
    <span class="label">${e.entity}</span>
    <span class="score">${pct}%</span>
  </div>`;
}

export function showRedactionPrompt(
  entities: InferenceResponseEntity[],
): Promise<"redact" | "keep"> {
  return new Promise((resolve) => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "closed" });

    const cleanup = (choice: "redact" | "keep") => {
      host.remove();
      resolve(choice);
    };

    const rows = entities.map(entityRow).join("");
    const plural = entities.length !== 1 ? "items" : "item";

    shadow.innerHTML = `
      <style>${STYLES}</style>
      <div class="backdrop">
        <div class="card">
          <div class="header">
            <span class="title">Sensitive data detected</span>
            <span class="count">${entities.length} ${plural}</span>
          </div>
          <div class="entity-list">${rows}</div>
          <div class="actions">
            <button class="btn btn-keep" data-action="keep">Keep original</button>
            <button class="btn btn-redact" data-action="redact">Redact</button>
          </div>
        </div>
      </div>
    `;

    shadow
      .querySelector('[data-action="keep"]')!
      .addEventListener("click", () => cleanup("keep"));
    shadow
      .querySelector('[data-action="redact"]')!
      .addEventListener("click", () => cleanup("redact"));
    shadow
      .querySelector(".backdrop")!
      .addEventListener("click", (e) => {
        if ((e.target as HTMLElement).classList.contains("backdrop")) {
          cleanup("keep");
        }
      });
  });
}
