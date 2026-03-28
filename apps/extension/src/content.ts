import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";
import { debounce, isEditable, getEditedText, setEditedText, insertTextAtCursor } from "./field-utils";
import { getInferenceResult, redactImage } from "./inference-client";
import { showRedactionPrompt } from "./redaction-overlay";

interface EnterpriseState {
  mode?: string;
  enterpriseKey?: string;
  enabled?: boolean;
}

function readEnterpriseState(): Promise<EnterpriseState> {
  return new Promise((resolve) => {
    chrome.storage.local.get(['mode', 'enterpriseKey', 'enabled'], (data) => {
      resolve(data as EnterpriseState);
    });
  });
}

/* ── Enterprise Allowed Domains ──────────────────────────── */

let enterpriseAllowedDomains: string[] | null = null;
let domainsFetched = false;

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

function isCurrentUrlAllowed(): boolean {
  if (!enterpriseAllowedDomains || enterpriseAllowedDomains.length === 0) {
    return false;
  }
  const hostname = window.location.hostname;
  return enterpriseAllowedDomains.some((domain) => hostname === domain || hostname.endsWith('.' + domain));
}

// Fetch allowed domains once on content script init
(async () => {
  try {
    const state = await readEnterpriseState();
    if (state.mode === 'enterprise' && state.enterpriseKey) {
      const domains = await fetchAllowedDomainsFromBackground(state.enterpriseKey);
      enterpriseAllowedDomains = domains;
      domainsFetched = true;
      console.log('[RakshaNetra] Enterprise allowed domains loaded:', domains);

      if (isCurrentUrlAllowed()) {
        console.log(`[RakshaNetra] Domain "${window.location.hostname}" is in allowed list — redaction bypassed.`);
      }
    }
  } catch (err) {
    console.error('[RakshaNetra] Error fetching allowed domains:', err);
  }
})();

/* ── Activity Logging ────────────────────────────────────── */

function sendActivityLog(
  entities: InferenceResponseEntity[],
  text: string,
  actionType: 'paste' | 'type',
  choice: 'redact' | 'keep',
): void {
  readEnterpriseState().then((state) => {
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

document.addEventListener("drop", async (event) => {
  if (handledEvents.has(event)) return;

  event.preventDefault();
  event.stopPropagation();

  const original = event.dataTransfer?.files?.[0] ?? null;
  if (!original || !original.type.startsWith('image/')) return;

  try {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(original);
    });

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

    const newDt = new DataTransfer();
    newDt.items.add(finalFile); 

    const newEvent = new DragEvent('drop', {
      bubbles: true,
      cancelable: true,
      dataTransfer: newDt,
    });

    handledEvents.add(newEvent); 
    event.target?.dispatchEvent(newEvent);
  } catch (error) {
    console.error("Image redaction failed:", error);
    
    // Fallback to original
    const newDt = new DataTransfer();
    newDt.items.add(original); 

    const newEvent = new DragEvent('drop', {
      bubbles: true,
      cancelable: true,
      dataTransfer: newDt,
    });

    handledEvents.add(newEvent); 
    event.target?.dispatchEvent(newEvent);
  }
}, true);
