import type { InferenceSchema, InferenceResponse, InferenceResponseEntity } from "@yashrajn-cipathon/common";

export function getInferenceResult(
  text: string,
  action: "paste" | "type",
): Promise<InferenceResponse | undefined> {
  const payload: InferenceSchema = { action, text, url: window.location.href };

  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: "REDACT", payload },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError.message);
          resolve(undefined);
          return;
        }
        if (response?.redacted != null && Array.isArray(response?.entities)) {
          resolve(response as InferenceResponse);
          return;
        }
        resolve(undefined);
      },
    );
  });
}

export function redactImage(
  imageBase64: string
): Promise<{ imageBase64: string; entities: InferenceResponseEntity[] } | undefined> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: "REDACT_IMAGE", payload: imageBase64 },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError.message);
          resolve(undefined);
          return;
        }
        if (response?.success && response?.imageBase64) {
          resolve({ imageBase64: response.imageBase64, entities: response.entities || [] });
          return;
        }
        resolve(undefined);
      },
    );
  });
}

export function redactPdf(
  pdfBase64: string
): Promise<{ pdfBase64: string; entities: InferenceResponseEntity[] } | undefined> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: "REDACT_PDF", payload: pdfBase64 },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error(chrome.runtime.lastError.message);
          resolve(undefined);
          return;
        }
        if (response?.success && response?.pdfBase64) {
          resolve({ pdfBase64: response.pdfBase64, entities: response.entities || [] });
          return;
        }
        resolve(undefined);
      },
    );
  });
}

