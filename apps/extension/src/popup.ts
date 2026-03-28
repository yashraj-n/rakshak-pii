/**
 * RakshaNetra — Popup State Machine
 *
 * Views: view-setup | view-secondary-setup | view-enterprise-key | view-dashboard
 */

interface StorageData {
  mode?: "local" | "enterprise";
  subMode?: "standard" | "advanced" | "key" | "request";
  enterpriseKey?: string;
  enabled?: boolean;
  localAllowedDomains?: string[];
  lastPolicySyncedAt?: string;
  
  // Telemetry
  redactionsToday?: number;
  totalRedactions?: number;
  pasteBlocked?: number;
  typingBlocked?: number;
}

// ── Helpers ──────────────────────────────────────────────

console.log('[RakshaNetra] Popup JS Loaded');

function $(id: string): HTMLElement | null {
  const el = document.getElementById(id);
  if (!el && id !== 'view-secondary-setup') {
    console.warn(`[RakshaNetra] Element not found: #${id}`);
  }
  return el;
}

function showView(viewId: string): void {
  console.log(`[RakshaNetra] Switching to View: ${viewId}`);
  document.querySelectorAll(".view").forEach((el) => {
    el.classList.remove("active");
  });
  
  const target = $(viewId);
  if (target) {
    // allow reflow
    setTimeout(() => {
      target.classList.add("active");
    }, 10);
  } else {
    console.error(`[RakshaNetra] Failed to switch to missing view: ${viewId}`);
  }
}

function readStorage(): Promise<StorageData> {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      ["mode", "subMode", "enterpriseKey", "enabled", "redactionsToday", "totalRedactions", "pasteBlocked", "typingBlocked", "localAllowedDomains", "lastPolicySyncedAt"],
      (data) => resolve(data as StorageData)
    );
  });
}

function writeStorage(data: Partial<StorageData>): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set(data, resolve);
  });
}

// Count up animation
function animateValue(obj: HTMLElement | null, start: number, end: number, duration: number) {
  if (!obj) return;
  let startTimestamp: number | null = null;
  const step = (timestamp: number) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    // Ease out quad
    const easeOut = progress * (2 - progress);
    obj.innerHTML = Math.floor(easeOut * (end - start) + start).toString();
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      obj.innerHTML = end.toString();
    }
  };
  window.requestAnimationFrame(step);
}

function updateTelemetry(id: string, newVal: number, animate: boolean = true) {
  const el = $(id);
  if (!el) return;
  const oldVal = parseInt(el.getAttribute("data-val") || "0", 10);
  if (oldVal !== newVal) {
    el.setAttribute("data-val", newVal.toString());
    if (animate) {
      animateValue(el, oldVal, newVal, 800);
    } else {
      el.innerHTML = newVal.toString();
    }
  }
}

// ── Dashboard Rendering ──────────────────────────────────

async function renderDashboard(data: StorageData): Promise<void> {
  const isEnterprise = data.mode === "enterprise";

  // Telemetry updates
  updateTelemetry("stat-redactions-today", data.redactionsToday ?? 0, false);
  updateTelemetry("stat-total-redactions", data.totalRedactions ?? 0, false);
  updateTelemetry("stat-paste-blocked", data.pasteBlocked ?? 0, false);
  updateTelemetry("stat-typing-blocked", data.typingBlocked ?? 0, false);

  // Protection toggle state
  const enabled = data.enabled !== false; 
  updateToggleUI(enabled);

  // Site control restriction (Enterprise mode)
  const siteControlBtn = $("btn-site-control");
  const lastSynced = $("last-synced-text");

  if (isEnterprise) {
    if (siteControlBtn) siteControlBtn.classList.add("hidden");
    if (lastSynced && data.lastPolicySyncedAt) {
      lastSynced.classList.remove("hidden");
      const date = new Date(data.lastPolicySyncedAt);
      lastSynced.textContent = `Last synced: ${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  } else {
    if (siteControlBtn) siteControlBtn.classList.remove("hidden");
    if (lastSynced) lastSynced.classList.add("hidden");
  }

  // Bypass analysis
  chrome.runtime.sendMessage({ type: "CHECK_SITE_STATUS" }, (response) => {
    const indicator = $("site-bypass-indicator");
    if (response?.isBypassed) {
      indicator?.classList.remove("hidden");
    } else {
      indicator?.classList.add("hidden");
    }

    // Also update sub-panel toggle state if open
    const toggle = $("site-control-toggle");
    if (toggle) {
        const thumb = toggle.querySelector(".site-toggle-thumb") as HTMLSpanElement;
        const textEl = $("current-domain-text");
        if (response?.isBypassed) {
            toggle.classList.add("bg-dark-surface");
            toggle.classList.remove("bg-risk-low");
            toggle.classList.remove("active");
            toggle.classList.add("inactive");
            if (thumb) thumb.style.transform = "translateX(-20px)";
            if (textEl) textEl.textContent = "Disabled for this site";
        } else {
            toggle.classList.remove("bg-dark-surface");
            toggle.classList.add("bg-risk-low");
            toggle.classList.add("active");
            toggle.classList.remove("inactive");
            if (thumb) thumb.style.transform = "translateX(0px)";
            if (textEl) textEl.textContent = "Global Coverage Active";
        }
    }
  });

  // Enterprise dashboard link
  const dashboardLink = $("enterprise-dashboard-link");
  if (isEnterprise && data.enterpriseKey) {
    if(dashboardLink) {
      (dashboardLink as HTMLAnchorElement).href = "http://localhost:3000";
      dashboardLink.classList.remove("hidden");
      dashboardLink.classList.add("flex");
    }
  } else {
    if(dashboardLink) {
      dashboardLink.classList.add("hidden");
      dashboardLink.classList.remove("flex");
    }
  }

  // Populate Allowed domains if in local mode
  if (!isEnterprise) {
    renderAllowedDomains(data.localAllowedDomains ?? []);
  }

  showView("view-dashboard");
}

function renderAllowedDomains(domains: string[]): void {
  const list = $("exempt-domains-list");
  if (!list) return;
  list.innerHTML = "";

  domains.forEach(domain => {
    const chip = document.createElement("span");
    chip.className = "inline-flex items-center gap-1.5 px-2 py-1 rounded border border-[#3FBF7F]/30 bg-[#3FBF7F]/10 text-[10px] text-[#3FBF7F] font-mono group transition-colors hover:border-[#3FBF7F]";
    chip.innerHTML = `
      ${domain}
      <button class="hover:text-risk-high transition-colors focus:outline-none group-hover:block"><svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></button>
    `;

    chip.querySelector("button")?.addEventListener("click", async () => {
      const current = await readStorage();
      const newList = (current.localAllowedDomains ?? []).filter(d => d !== domain);
      await writeStorage({ localAllowedDomains: newList });
      renderAllowedDomains(newList);
      // Refresh bypass indicator
      renderDashboard(await readStorage());
    });

    list.appendChild(chip);
  });
}

function updateToggleUI(enabled: boolean): void {
  const toggle = $("protection-toggle") as HTMLButtonElement;
  if (!toggle) return;
  const thumb = toggle.querySelector(".toggle-thumb") as HTMLSpanElement;
  const label = $("toggle-label");
  const badge = $("status-badge");
  const glow = $("toggle-card-glow");

  const riskHighDot = "w-1.5 h-1.5 rounded-full bg-risk-high shadow-[0_0_6px_rgba(224,82,82,0.8)]";
  const riskLowDot = "w-1.5 h-1.5 rounded-full bg-risk-low shadow-[0_0_6px_rgba(63,175,122,0.8)]";

  if (enabled) {
    toggle.classList.remove("inactive");
    toggle.classList.add("active");
    if (thumb) thumb.style.transform = "translateX(24px)";
    if (label) {
      label.textContent = "Shield Engaged";
      label.className = "text-sm font-medium text-risk-low tracking-wide transition-colors duration-300";
    }
    if (badge) {
      badge.innerHTML = `
        <span class="pulse-dot ${riskLowDot} animate-pulse"></span>
        <span class="status-text text-[9px] font-mono tracking-widest text-risk-low uppercase">ACTIVE</span>
      `;
      badge.className = "flex items-center gap-1.5 px-2.5 py-1 bg-dark-surface-alt border border-dark-border rounded shadow-inner transition-colors duration-300";
    }
    if (glow) {
      glow.className = "absolute inset-0 bg-risk-low/5 opacity-100 transition-colors duration-500 pointer-events-none";
    }
  } else {
    toggle.classList.remove("active");
    toggle.classList.add("inactive");
    if (thumb) thumb.style.transform = "translateX(0px)";
    if (label) {
      label.textContent = "Shield Disabled";
      label.className = "text-sm font-medium text-risk-high tracking-wide transition-colors duration-300";
    }
    if (badge) {
      badge.innerHTML = `
        <span class="pulse-dot ${riskHighDot} animate-pulse"></span>
        <span class="status-text text-[9px] font-mono tracking-widest text-risk-high uppercase">OFFLINE</span>
      `;
      badge.className = "flex items-center gap-1.5 px-2.5 py-1 bg-risk-high/5 border border-risk-high/30 rounded shadow-inner transition-colors duration-300";
    }
    if (glow) {
      glow.className = "absolute inset-0 bg-risk-high/5 opacity-100 transition-colors duration-500 pointer-events-none";
    }
  }
}

// ── Initialization ───────────────────────────────────────

document.addEventListener("DOMContentLoaded", async () => {
  try {
    console.log('[RakshaNetra] DOM Ready, checking storage...');
    const data = await readStorage();

    if (!data.mode) {
      showView("view-setup");
    } else if (data.mode === "enterprise" && !data.enterpriseKey && data.subMode !== "request") {
      showView("view-enterprise-key");
    } else {
      await renderDashboard(data);
    }
  } catch (err) {
    console.error('[RakshaNetra] Startup Error:', err);
  }

  // ── Step 1: Landing Flow ──

  let tempMode: "local" | "enterprise" = "local";

  $("btn-mode-local")?.addEventListener("click", async () => {
    try {
      console.log('[RakshaNetra] Activating Local Mode');
      await writeStorage({ mode: "local", subMode: "standard", enabled: true });
      await renderDashboard(await readStorage());
    } catch (err) {
      console.error('[RakshaNetra] Local Mode Error:', err);
    }
  });

  $("btn-mode-enterprise")?.addEventListener("click", () => {
    try {
      console.log('[RakshaNetra] Switching to Enterprise Auth');
      showView("view-enterprise-key");
    } catch (err) {
      console.error('[RakshaNetra] Enterprise Mode Error:', err);
    }
  });

  // ── Enterprise Flow ──

  $("btn-back-secondary")?.addEventListener("click", () => {
    showView("view-setup");
  });

  $("btn-activate")?.addEventListener("click", async () => {
    const input = $("input-enterprise-key") as HTMLInputElement;
    const error = $("enterprise-error");
    if (!input || !error) return;
    
    const key = input.value.trim();

    if (!key) {
      error.classList.remove("hidden");
      input.classList.remove("border-dark-border", "border-b-brand-600/30", "focus:border-brand-500", "focus:border-b-brand-500");
      input.classList.add("border-risk-high", "border-b-risk-high");
      return;
    }

    error.classList.add("hidden");
    await writeStorage({ mode: "enterprise", subMode: "key", enterpriseKey: key, enabled: true });
    await renderDashboard(await readStorage());
  });

  $("input-enterprise-key")?.addEventListener("input", () => {
    $("enterprise-error")?.classList.add("hidden");
    const input = $("input-enterprise-key") as HTMLInputElement;
    if (input) {
      input.classList.remove("border-risk-high", "border-b-risk-high");
      input.classList.add("border-dark-border", "border-b-brand-600/30", "focus:border-brand-500", "focus:border-b-brand-500");
    }
  });

  // ── Dashboard Interaction ──

  $("btn-site-control")?.addEventListener("click", () => {
    $("site-control-panel")?.classList.remove("translate-y-[110%]");
  });

  $("btn-close-site-control")?.addEventListener("click", () => {
    $("site-control-panel")?.classList.add("translate-y-[110%]");
  });

  $("site-control-toggle")?.addEventListener("click", async function() {
    chrome.runtime.sendMessage({ type: "CHECK_SITE_STATUS" }, async (response) => {
        const domain = response?.hostname;
        if (!domain) return;

        const current = await readStorage();
        let list = current.localAllowedDomains ?? [];
        
        if (this.classList.contains("active")) {
            // Disable coverage for this site -> ADD to list
            if (list.indexOf(domain) === -1) {
                list = [...list, domain];
            }
        } else {
            // Enable coverage for this site -> REMOVE from list
            list = list.filter(d => d !== domain);
        }

        await writeStorage({ localAllowedDomains: list });
        await renderDashboard(await readStorage());
    });
  });

  $("btn-add-exempt-domain")?.addEventListener("click", async () => {
    const input = $("new-exempt-domain") as HTMLInputElement;
    if (!input || !input.value.trim()) return;

    const domain = input.value.trim();
    input.value = "";

    const current = await readStorage();
    const list = current.localAllowedDomains ?? [];
    if (list.indexOf(domain) === -1) {
        const newList = [...list, domain];
        await writeStorage({ localAllowedDomains: newList });
        renderAllowedDomains(newList);
        await renderDashboard(await readStorage());
    }
  });

  $("exempt-domains-list")?.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", function() {
      this.parentElement?.remove();
    });
  });

  $("protection-toggle")?.addEventListener("click", async () => {
    const current = await readStorage();
    const nextEnabled = !(current.enabled !== false);
    
    updateToggleUI(nextEnabled);
    await writeStorage({ enabled: nextEnabled });
    
    if (chrome?.runtime?.sendMessage) {
      chrome.runtime.sendMessage({ type: "TOGGLE_PROTECTION", enabled: nextEnabled });
    }
  });

  $("btn-reset")?.addEventListener("click", async () => {
    try {
      console.log('[RakshaNetra] Full System Reset Initiated');
      
      // Clear all extension data
      if (chrome?.storage?.local) {
        await new Promise<void>((resolve) => chrome.storage.local.clear(resolve));
      }
      
      // Reset UI telemetry counters immediately
      const stats = ["stat-redactions-today", "stat-total-redactions", "stat-paste-blocked", "stat-typing-blocked"];
      stats.forEach(id => {
        const el = $(id);
        if (el) {
          el.innerHTML = "0";
          el.setAttribute("data-val", "0");
        }
      });

      // Redirect back to landing page
      showView("view-setup");
    } catch (err) {
      console.error('[RakshaNetra] Reset Error:', err);
    }
  });

  // Telemetry updates listener
  if (chrome?.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.redactionsToday) updateTelemetry("stat-redactions-today", (changes.redactionsToday.newValue as number) ?? 0, true);
      if (changes.totalRedactions) updateTelemetry("stat-total-redactions", (changes.totalRedactions.newValue as number) ?? 0, true);
      if (changes.pasteBlocked) updateTelemetry("stat-paste-blocked", (changes.pasteBlocked.newValue as number) ?? 0, true);
      if (changes.typingBlocked) updateTelemetry("stat-typing-blocked", (changes.typingBlocked.newValue as number) ?? 0, true);
    });
  }
});