import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";

const STYLES = `
  * { margin: 0; padding: 0; box-sizing: border-box; }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  }

  .card {
    background: radial-gradient(circle at 50% 0%, rgba(198,168,90,0.08) 0%, transparent 40%), linear-gradient(180deg, #0A0F14 0%, #0D1117 100%);
    border: 1px solid rgba(198,168,90,0.15);
    border-radius: 6px;
    padding: 16px 20px;
    width: 360px;
    max-width: 90vw;
    max-height: 80vh;
    box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.4), 0 8px 32px rgba(0, 0, 0, 0.6);
    color: #e4e4e7;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
  }

  /* Ultra-subtle noise overlay */
  .card::before {
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.03;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 0;
  }

  .content-wrapper {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
  }

  .header-icon {
    color: #C6A85A;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .title {
    font-size: 13px;
    font-weight: 500;
    color: #C6A85A;
    letter-spacing: 0.05em;
  }

  .count {
    font-size: 11px;
    color: #71717a;
    opacity: 0.6;
    margin-left: auto;
    font-variant-numeric: tabular-nums;
  }

  .entity-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    overflow-y: auto;
    max-height: 220px;
    margin-bottom: 16px;
    padding-right: 4px;
  }

  .entity-list::-webkit-scrollbar {
    width: 4px;
  }
  .entity-list::-webkit-scrollbar-track {
    background: rgba(255,255,255,0.02);
  }
  .entity-list::-webkit-scrollbar-thumb {
    background: rgba(198,168,90,0.2);
    border-radius: 2px;
  }

  @keyframes scanline {
    0% { transform: translateY(-100%); opacity: 0; }
    50% { opacity: 0.5; }
    100% { transform: translateY(100%); opacity: 0; }
  }

  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    font-size: 12px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.04);
    border-radius: 4px;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }

  .row:hover {
    transform: scale(1.01);
    border-color: rgba(198,168,90,0.3);
    box-shadow: 0 0 12px rgba(198, 168, 90, 0.08), inset 0 0 0 1px rgba(198, 168, 90, 0.1);
    z-index: 10;
  }

  .row::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, transparent, rgba(198,168,90,0.1), transparent);
    height: 10px;
    width: 100%;
    opacity: 0;
    pointer-events: none;
  }

  .row:hover::after {
    animation: scanline 0.8s ease-out 1;
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .dot-high-risk {
    background: #B23A3A;
    box-shadow: 0 0 4px #B23A3A;
  }

  .dot-safe {
    background: #3FBF7F;
    box-shadow: 0 0 4px #3FBF7F;
  }

  .word {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #ffffff;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 11.5px;
  }

  .label {
    font-size: 9.5px;
    color: #C6A85A;
    background: transparent;
    padding: 3px 6px;
    border-radius: 3px;
    border: 1px solid rgba(198,168,90,0.4);
    white-space: nowrap;
    letter-spacing: 0.03em;
  }

  .score {
    font-size: 10px;
    white-space: nowrap;
    min-width: 32px;
    text-align: right;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  }

  .score-high {
    color: #3FBF7F;
  }

  .score-low {
    color: #71717a;
  }

  .actions {
    display: flex;
    gap: 12px;
    margin-top: auto;
  }

  .btn {
    flex: 1;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 11.5px;
    font-weight: 500;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 0.2s ease;
    letter-spacing: 0.02em;
  }

  .btn-keep {
    background: transparent;
    border-color: rgba(255,255,255,0.1);
    color: #a1a1aa;
  }

  .btn-keep:hover { 
    background: rgba(198,168,90,0.05); 
    border-color: rgba(198,168,90,0.2);
    color: #e4e4e7;
  }

  .btn-redact {
    background: #7A1F1F;
    color: #fafafa;
    border-color: #7A1F1F;
  }

  .btn-redact:hover { 
    background: #8A2424; 
    box-shadow: inset 0 0 12px rgba(255,0,0,0.2);
    transform: translateY(-1px);
  }
`;

function entityRow(e: InferenceResponseEntity): string {
  const scoreNum = e.score * 100;
  const pct = scoreNum.toFixed(0);
  const escaped = e.word.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  
  // Define high-risk patterns based on standard PII categories
  const isHighRisk = ['PAN', 'AADHAAR', 'CREDIT_CARD', 'EMAIL_ADDRESS', 'PHONE_NUMBER'].includes(e.entity);
  const dotClass = isHighRisk ? 'dot-high-risk' : 'dot-safe';
  const scoreClass = scoreNum >= 95 ? 'score-high' : 'score-low';

  return \`<div class="row">
    <div class="status-dot \${dotClass}"></div>
    <span class="word" title="\${escaped}">\${escaped}</span>
    <span class="label">\${e.entity}</span>
    <span class="score \${scoreClass}">\${pct}%</span>
  </div>\`;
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

    const iconSvg = \`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
      <circle cx="12" cy="11" r="3"></circle>
    </svg>\`;

    shadow.innerHTML = \`
      <style>\${STYLES}</style>
      <div class="backdrop">
        <div class="card">
          <div class="content-wrapper">
            <div class="header">
              <div class="header-icon">\${iconSvg}</div>
              <span class="title">Sensitive Data Detected</span>
              <span class="count">\${entities.length} \${plural}</span>
            </div>
            <div class="entity-list">\${rows}</div>
            <div class="actions">
              <button class="btn btn-keep" data-action="keep">Keep Original</button>
              <button class="btn btn-redact" data-action="redact">Redact</button>
            </div>
          </div>
        </div>
      </div>
    \`;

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
