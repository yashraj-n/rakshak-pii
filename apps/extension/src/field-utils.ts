const TEXT_INPUT_TYPES = new Set([
  "text", "search", "url", "tel", "email", "password", "number", "",
]);

export function debounce(fn: () => void, ms: number) {
  let id: ReturnType<typeof setTimeout> | undefined;
  return () => {
    if (id !== undefined) clearTimeout(id);
    id = setTimeout(() => {
      id = undefined;
      fn();
    }, ms);
  };
}

export function isTextField(
  el: EventTarget | null,
): el is HTMLInputElement | HTMLTextAreaElement {
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return TEXT_INPUT_TYPES.has(el.type);
  return false;
}

export function isEditable(el: EventTarget | null): el is HTMLElement {
  return el instanceof HTMLElement && (el.isContentEditable || isTextField(el));
}

export function getEditedText(el: HTMLElement): string {
  if (el.isContentEditable) return el.innerText.replace(/\u200b/g, "");
  if (isTextField(el)) return el.value;
  return "";
}

export function setEditedText(el: HTMLElement, text: string) {
  if (el.isContentEditable) {
    el.innerText = text;
    return;
  }
  if (isTextField(el)) {
    el.value = text;
    el.setSelectionRange(text.length, text.length);
  }
}

export function insertTextAtCursor(el: HTMLElement, text: string) {
  if (el.isContentEditable) {
    document.execCommand("insertText", false, text);
    return;
  }
  if (isTextField(el)) {
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    el.value = el.value.slice(0, start) + text + el.value.slice(end);
    const caret = start + text.length;
    el.setSelectionRange(caret, caret);
  }
}
