import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";
import { debounce, isEditable, getEditedText, setEditedText, insertTextAtCursor } from "./field-utils";
import { getInferenceResult } from "./inference-client";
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
