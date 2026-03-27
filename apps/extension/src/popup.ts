/**
 * Cipathon Guard — Popup State Machine
 *
 * Views: view-setup | view-enterprise-key | view-dashboard
 * Storage keys: mode, enterpriseKey, enabled,
 *               redactionsToday, totalRedactions, pasteBlocked, typingBlocked
 */

interface StorageData {
  mode?: "personal" | "enterprise";
  enterpriseKey?: string;
  enabled?: boolean;
  redactionsToday?: number;
  totalRedactions?: number;
  pasteBlocked?: number;
  typingBlocked?: number;
}

// ── Helpers ──────────────────────────────────────────────

function $(id: string): HTMLElement {
  return document.getElementById(id)!;
}

function showView(viewId: string): void {
  document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
  $(viewId).classList.add("active");
}

function readStorage(): Promise<StorageData> {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      ["mode", "enterpriseKey", "enabled", "redactionsToday", "totalRedactions", "pasteBlocked", "typingBlocked"],
      (data) => resolve(data as StorageData)
    );
  });
}

function writeStorage(data: Partial<StorageData>): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set(data, resolve);
  });
}

// ── Dashboard Rendering ──────────────────────────────────

function renderDashboard(data: StorageData): void {
  const isEnterprise = data.mode === "enterprise";

  // Stats
  $("stat-redactions-today").textContent = String(data.redactionsToday ?? 0);
  $("stat-total-redactions").textContent = String(data.totalRedactions ?? 0);
  $("stat-paste-blocked").textContent = String(data.pasteBlocked ?? 0);
  $("stat-typing-blocked").textContent = String(data.typingBlocked ?? 0);

  // Protection toggle state
  const enabled = data.enabled !== false; // default ON
  updateToggleUI(enabled);

  // Mode label
  const modeLabel = $("mode-label");
  if (isEnterprise) {
    modeLabel.textContent = "Enterprise";
    modeLabel.classList.remove("bg-brand-500/10", "text-brand-400");
    modeLabel.classList.add("bg-accent-500/10", "text-accent-400");
  } else {
    modeLabel.textContent = "Personal";
    modeLabel.classList.remove("bg-accent-500/10", "text-accent-400");
    modeLabel.classList.add("bg-brand-500/10", "text-brand-400");
  }

  // Enterprise-specific elements
  const keyDisplay = $("enterprise-key-display") as HTMLParagraphElement;
  const dashboardLink = $("enterprise-dashboard-link") as HTMLAnchorElement;

  if (isEnterprise && data.enterpriseKey) {
    // Mask key — show first 4 and last 4 chars
    const key = data.enterpriseKey;
    const masked =
      key.length > 8
        ? key.slice(0, 4) + "-****-" + key.slice(-4)
        : key;
    keyDisplay.textContent = masked;
    keyDisplay.classList.remove("hidden");

    dashboardLink.href = "http://localhost:3000"; // enterprise dashboard URL
    dashboardLink.classList.remove("hidden");
    dashboardLink.classList.add("flex");
  } else {
    keyDisplay.classList.add("hidden");
    dashboardLink.classList.add("hidden");
    dashboardLink.classList.remove("flex");
  }

  showView("view-dashboard");
}

function updateToggleUI(enabled: boolean): void {
  const toggle = $("protection-toggle") as HTMLButtonElement;
  const thumb = toggle.querySelector(".toggle-thumb") as HTMLSpanElement;
  const label = $("toggle-label");
  const badge = $("status-badge");
  const iconWrap = $("toggle-icon");

  if (enabled) {
    toggle.classList.remove("bg-gray-700");
    toggle.classList.add("bg-emerald-500");
    thumb.style.transform = "translateX(0px)";
    thumb.style.left = "22px";
    label.textContent = "Protection is ON";
    badge.innerHTML = `
      <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-slow"></span>
      <span class="text-[10px] font-medium text-emerald-400">Active</span>
    `;
    badge.classList.remove("bg-red-500/10", "border-red-500/20");
    badge.classList.add("bg-emerald-500/10", "border-emerald-500/20");
    iconWrap.classList.remove("bg-red-500/10");
    iconWrap.classList.add("bg-emerald-500/10");
    iconWrap.innerHTML = `<svg class="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>`;
  } else {
    toggle.classList.remove("bg-emerald-500");
    toggle.classList.add("bg-gray-700");
    thumb.style.transform = "translateX(0px)";
    thumb.style.left = "2px";
    label.textContent = "Protection is OFF";
    badge.innerHTML = `
      <span class="w-1.5 h-1.5 rounded-full bg-red-400"></span>
      <span class="text-[10px] font-medium text-red-400">Inactive</span>
    `;
    badge.classList.remove("bg-emerald-500/10", "border-emerald-500/20");
    badge.classList.add("bg-red-500/10", "border-red-500/20");
    iconWrap.classList.remove("bg-emerald-500/10");
    iconWrap.classList.add("bg-red-500/10");
    iconWrap.innerHTML = `<svg class="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>`;
  }
}

// ── Initialization ───────────────────────────────────────

document.addEventListener("DOMContentLoaded", async () => {
  const data = await readStorage();

  if (!data.mode) {
    showView("view-setup");
  } else {
    renderDashboard(data);
  }

  // ── Setup View Handlers ──

  $("btn-personal").addEventListener("click", async () => {
    await writeStorage({ mode: "personal", enabled: true });
    const updated = await readStorage();
    renderDashboard(updated);
  });

  $("btn-enterprise").addEventListener("click", () => {
    showView("view-enterprise-key");
  });

  // ── Enterprise Key View Handlers ──

  $("btn-back-setup").addEventListener("click", () => {
    showView("view-setup");
  });

  $("btn-activate").addEventListener("click", async () => {
    const input = $("input-enterprise-key") as HTMLInputElement;
    const error = $("enterprise-error");
    const key = input.value.trim();

    if (!key) {
      error.classList.remove("hidden");
      input.classList.add("border-red-500");
      return;
    }

    error.classList.add("hidden");
    input.classList.remove("border-red-500");

    await writeStorage({ mode: "enterprise", enterpriseKey: key, enabled: true });
    const updated = await readStorage();
    renderDashboard(updated);
  });

  // Clear error on input
  ($("input-enterprise-key") as HTMLInputElement).addEventListener("input", () => {
    $("enterprise-error").classList.add("hidden");
    ($("input-enterprise-key") as HTMLInputElement).classList.remove("border-red-500");
  });

  // ── Dashboard Handlers ──

  let currentEnabled = data.enabled !== false;

  $("protection-toggle").addEventListener("click", async () => {
    currentEnabled = !currentEnabled;
    updateToggleUI(currentEnabled);
    await writeStorage({ enabled: currentEnabled });
    // Notify background script
    chrome.runtime.sendMessage({ type: "TOGGLE_PROTECTION", enabled: currentEnabled });
  });

  // Reset button
  $("btn-reset").addEventListener("click", async () => {
    await new Promise<void>((resolve) => chrome.storage.local.clear(resolve));
    showView("view-setup");
  });

  // Listen for storage changes to update stats in real-time
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.redactionsToday) {
      $("stat-redactions-today").textContent = String(changes.redactionsToday.newValue ?? 0);
    }
    if (changes.totalRedactions) {
      $("stat-total-redactions").textContent = String(changes.totalRedactions.newValue ?? 0);
    }
    if (changes.pasteBlocked) {
      $("stat-paste-blocked").textContent = String(changes.pasteBlocked.newValue ?? 0);
    }
    if (changes.typingBlocked) {
      $("stat-typing-blocked").textContent = String(changes.typingBlocked.newValue ?? 0);
    }
  });
});