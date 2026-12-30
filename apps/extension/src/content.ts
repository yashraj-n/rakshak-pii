import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";
import { debounce, isEditable, getEditedText, setEditedText, insertTextAtCursor } from "./field-utils";
import { getInferenceResult, redactImage, redactPdf } from "./inference-client";
import { showRedactionPrompt } from "./redaction-overlay";

interface ExtensionState {
  mode?: 'local' | 'enterprise';
  enterpriseKey?: string;
  enabled?: boolean;
  localAllowedDomains?: string[];
}

function readExtensionState(): Promise<ExtensionState> {
  return new Promise((resolve) => {
    chrome.storage.local.get(['mode', 'enterpriseKey', 'enabled', 'localAllowedDomains'], (data) => {
      resolve(data as ExtensionState);
    });
  });
}

/* ── Allowed Domains (Local + Enterprise) ────────────────── */

let enterpriseAllowedDomains: string[] | null = null;
let localAllowedDomains: string[] | null = null;
let currentMode: 'local' | 'enterprise' | undefined;
let protectionEnabled = true;

function fetchAllowedDomainsFromBackground(enterpriseCode: string): Promise<string[]> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: 'FETCH_ALLOWED_DOMAINS', enterpriseCode },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error('[RakshaNetra] Failed to fetch allowed domains:', chrome.runtime.lastError.message);
          resolve([]);
          return;
        }
        resolve(response?.allowedDomains ?? []);
      },
    );
  });
}

function isDomainInList(domains: string[] | null): boolean {
  if (!domains || domains.length === 0) return false;
  const hostname = window.location.hostname;
  return domains.some((domain) => hostname === domain || hostname.endsWith('.' + domain));
}

function isCurrentUrlAllowed(): boolean {
  // Check enterprise allowed domains
  if (isDomainInList(enterpriseAllowedDomains)) return true;
  // Check local allowed domains (local mode)
  if (currentMode === 'local' && isDomainInList(localAllowedDomains)) return true;
  return false;
}

// Fetch allowed domains once on content script init
(async () => {
  try {
    const state = await readExtensionState();
    currentMode = state.mode;
    protectionEnabled = state.enabled !== false;

    if (state.mode === 'enterprise' && state.enterpriseKey) {
      const domains = await fetchAllowedDomainsFromBackground(state.enterpriseKey);
      enterpriseAllowedDomains = domains;
      console.log('[RakshaNetra] Enterprise allowed domains loaded:', domains);
    }

    if (state.mode === 'local') {
      localAllowedDomains = state.localAllowedDomains ?? [];
      console.log('[RakshaNetra] Local allowed domains loaded:', localAllowedDomains);
    }

    if (isCurrentUrlAllowed()) {
      console.log(`[RakshaNetra] Domain "${window.location.hostname}" is in allowed list — Bypassed (User Allowed).`);
    }
  } catch (err) {
    console.error('[RakshaNetra] Error loading allowed domains:', err);
  }
})();

// Listen for storage changes to update extension state and allowed domains in real-time
chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    protectionEnabled = changes.enabled.newValue !== false;
  }
  if (changes.mode) {
    currentMode = changes.mode.newValue as 'local' | 'enterprise' | undefined;
  }
  if (changes.enterpriseKey) {
    const newKey = changes.enterpriseKey.newValue as string | undefined;
    if (newKey) {
      fetchAllowedDomainsFromBackground(newKey).then((domains) => {
        enterpriseAllowedDomains = domains;
      });
    } else {
      enterpriseAllowedDomains = null;
    }
  }
  if (changes.localAllowedDomains) {
    localAllowedDomains = (changes.localAllowedDomains.newValue as string[] | undefined) ?? [];
    console.log('[RakshaNetra] Local allowed domains updated:', localAllowedDomains);
  }
});

/* ── Activity Logging ────────────────────────────────────── */

function sendActivityLog(
  entities: InferenceResponseEntity[],
  text: string,
  actionType: 'paste' | 'type',
  choice: 'redact' | 'keep',
): void {
  readExtensionState().then((state) => {
    if (state.mode !== 'enterprise' || !state.enterpriseKey || state.enabled === false) {
      return;
    }

    const detectionType = [...new Set(entities.map((e) => e.entity))];
    const avgScore = entities.reduce((sum, e) => sum + e.score, 0) / entities.length;
    const probability = Math.round(avgScore * 100);

    chrome.runtime.sendMessage({
      type: 'LOG_ACTIVITY',
      payload: {
        enterpriseCode: state.enterpriseKey,
        payload: text,
        type: actionType,
        detectionType,
        probability,
        status: choice === 'redact' ? 'blocked' : 'allowed',
      },
    });
  }).catch(() => {});
}

const DEBOUNCE_MS = 400;

const IGNORE_SITES = [
  'docs.google.com',
  'mail.google.com',
  'calendar.google.com',
  'drive.google.com',
  'photos.google.com',
  'docs.microsoft.com',
  'outlook.com',
  'calendar.microsoft.com',
  'drive.microsoft.com',
  'photos.microsoft.com',
  'onedrive.com',
  'onedrive.live.com',
  'onedrive.live.com/photos',
  'onedrive.live.com/documents',
  'onedrive.live.com/videos',
  'onedrive.live.com/music',
  'onedrive.live.com/pictures',
  'onecompiler.com',
];

function isIgnoredSiteUrl(url: string): boolean {
  return IGNORE_SITES.some((site) => url.includes(site));
}

function shouldBypassRedaction(): boolean {
  if (!protectionEnabled) {
    return true;
  }
  // Check enterprise allowed domains first
  if (isCurrentUrlAllowed()) {
    return true;
  }
  return isIgnoredSiteUrl(window.location.href);
}


let applyingRedaction = false;
let redactionTarget: HTMLElement | null = null;
const dismissedKeys = new Set<string>();

function entityKey(e: InferenceResponseEntity): string {
  return `${e.entity}::${e.word}`;
}

function filterNewEntities(entities: InferenceResponseEntity[]): InferenceResponseEntity[] {
  return entities.filter((e) => !dismissedKeys.has(entityKey(e)));
}

function incrementTelemetry(key: string) {
  chrome.storage.local.get([key], (data) => {
    const current = typeof data[key] === "number" ? data[key] : 0;
    chrome.storage.local.set({ [key]: current + 1 });
  });
}

function dismissEntities(entities: InferenceResponseEntity[]) {
  for (const e of entities) dismissedKeys.add(entityKey(e));
}

function selectiveRedact(text: string, entities: InferenceResponseEntity[]): string {
  const sorted = [...entities].sort((a, b) => b.start - a.start);
  let result = text;
  for (const e of sorted) {
    result = result.slice(0, e.start) + `[${e.entity}]` + result.slice(e.end);
  }
  return result;
}

const scheduleTypingRedaction = debounce(async () => {
  const target = redactionTarget;
  redactionTarget = null;
  if (!target || applyingRedaction) return;

  const text = getEditedText(target);
  if (!text) return;

  const result = await getInferenceResult(text, "type");
  if (!result || result.entities.length === 0) return;

  const newEntities = filterNewEntities(result.entities);
  if (newEntities.length === 0) return;
  if (getEditedText(target) !== text) return;

  incrementTelemetry("redactionsToday");

  const choice = await showRedactionPrompt(newEntities);
  sendActivityLog(newEntities, text, 'type', choice);

  if (choice !== "redact") {
    incrementTelemetry("pasteBlocked");
    dismissEntities(newEntities);
    return;
  }

  if (getEditedText(target) !== text) return;

  applyingRedaction = true;
  try {
    incrementTelemetry("typingBlocked");
    setEditedText(target, selectiveRedact(text, newEntities));
  } finally {
    applyingRedaction = false;
  }
}, DEBOUNCE_MS);

document.addEventListener("input", (event) => {
  if (shouldBypassRedaction()) {
    return;
  }
  if (!isEditable(event.target) || applyingRedaction) return;
  redactionTarget = event.target;
  scheduleTypingRedaction();
});

document.addEventListener(
  "paste",
  async (event) => {
    if (shouldBypassRedaction()) {
      return;
    }
    const pasted =
      event.clipboardData?.getData("text/plain") ??
      event.clipboardData?.getData("text") ??
      "";

    const el = event.target as HTMLElement;
    if (!isEditable(el)) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    const result = await getInferenceResult(pasted, "paste");

    if (!result || result.entities.length === 0) {
      insertTextAtCursor(el, pasted);
      return;
    }

    incrementTelemetry("totalRedactions");

    const choice = await showRedactionPrompt(result.entities);
    sendActivityLog(result.entities, pasted, 'paste', choice);

    if (choice !== "redact") {
      incrementTelemetry("pasteBlocked");
      insertTextAtCursor(el, pasted);
    } else {
      incrementTelemetry("typingBlocked");
      insertTextAtCursor(el, selectiveRedact(pasted, result.entities));
    }
  },
  true,
);

const handledEvents = new WeakSet();

function reDispatchDrop(target: EventTarget | null, file: File): void {
  const newDt = new DataTransfer();
  newDt.items.add(file);

  const newEvent = new DragEvent('drop', {
    bubbles: true,
    cancelable: true,
    dataTransfer: newDt,
  });

  handledEvents.add(newEvent);
  target?.dispatchEvent(newEvent);
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleImageDrop(original: File, target: EventTarget | null): Promise<void> {
  try {
    const base64Data = await readFileAsBase64(original);
    const result = await redactImage(base64Data);

    let finalFile = original;

    if (result && result.entities.length > 0) {
      incrementTelemetry("totalRedactions");

      const choice = await showRedactionPrompt(result.entities);
      sendActivityLog(result.entities, "[IMAGE REDACTED]", 'paste', choice);

      if (choice === "redact") {
        incrementTelemetry("typingBlocked");
        const fetchResponse = await fetch(result.imageBase64);
        const blob = await fetchResponse.blob();
        finalFile = new File([blob], original.name, { type: 'image/png' });
      } else {
        incrementTelemetry("pasteBlocked");
      }
    }

    reDispatchDrop(target, finalFile);
  } catch (error) {
    console.error("Image redaction failed:", error);
    reDispatchDrop(target, original);
  }
}

async function handlePdfDrop(original: File, target: EventTarget | null): Promise<void> {
  try {
    const base64Data = await readFileAsBase64(original);
    const result = await redactPdf(base64Data);

    let finalFile = original;

    if (result && result.entities.length > 0) {
      incrementTelemetry("totalRedactions");

      const choice = await showRedactionPrompt(result.entities);
      sendActivityLog(result.entities, "[PDF REDACTED]", 'paste', choice);

      if (choice === "redact") {
        incrementTelemetry("typingBlocked");
        const fetchResponse = await fetch(result.pdfBase64);
        const blob = await fetchResponse.blob();
        finalFile = new File([blob], original.name, { type: 'application/pdf' });
      } else {
        incrementTelemetry("pasteBlocked");
      }
    }

    reDispatchDrop(target, finalFile);
  } catch (error) {
    console.error("PDF redaction failed:", error);
    reDispatchDrop(target, original);
  }
}

document.addEventListener("drop", async (event) => {
  if (handledEvents.has(event)) return;

  const original = event.dataTransfer?.files?.[0] ?? null;
  if (!original) return;

  const isImage = original.type.startsWith('image/');
  const isPdf = original.type === 'application/pdf';

  if (!isImage && !isPdf) return;

  event.preventDefault();
  event.stopPropagation();

  if (shouldBypassRedaction()) {
    console.log("[RakshaNetra] Bypassing file redaction for allowed domain");
    reDispatchDrop(event.target, original);
    return;
  }

  if (isImage) {
    await handleImageDrop(original, event.target);
  } else {
    await handlePdfDrop(original, event.target);
  }
}, true);
