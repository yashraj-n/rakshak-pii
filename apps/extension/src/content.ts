import type { InferenceResponseEntity } from "@yashrajn-cipathon/common";
import { debounce, isEditable, getEditedText, setEditedText, insertTextAtCursor } from "./field-utils";
import { getInferenceResult } from "./inference-client";
import { showRedactionPrompt } from "./redaction-overlay";

const DEBOUNCE_MS = 400;

let applyingRedaction = false;
let redactionTarget: HTMLElement | null = null;
const dismissedKeys = new Set<string>();

function entityKey(e: InferenceResponseEntity): string {
  return `${e.entity}::${e.word}`;
}

function filterNewEntities(entities: InferenceResponseEntity[]): InferenceResponseEntity[] {
  return entities.filter((e) => !dismissedKeys.has(entityKey(e)));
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

  const choice = await showRedactionPrompt(newEntities);

  if (choice !== "redact") {
    dismissEntities(newEntities);
    return;
  }

  if (getEditedText(target) !== text) return;

  applyingRedaction = true;
  try {
    setEditedText(target, selectiveRedact(text, newEntities));
  } finally {
    applyingRedaction = false;
  }
}, DEBOUNCE_MS);

document.addEventListener("input", (event) => {
  if (!isEditable(event.target) || applyingRedaction) return;
  redactionTarget = event.target;
  scheduleTypingRedaction();
});

document.addEventListener(
  "paste",
  async (event) => {
    const pasted =
      event.clipboardData?.getData("text/plain") ??
      event.clipboardData?.getData("text") ??
      "";

    event.preventDefault();
    event.stopImmediatePropagation();

    const el = event.target as HTMLElement;
    const result = await getInferenceResult(pasted, "paste");

    if (!result || result.entities.length === 0) {
      insertTextAtCursor(el, pasted);
      return;
    }

    const choice = await showRedactionPrompt(result.entities);
    insertTextAtCursor(el, choice === "redact" ? selectiveRedact(pasted, result.entities) : pasted);
  },
  true,
);
