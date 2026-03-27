import type { InferenceSchema, InferenceResponse } from "@yashrajn-cipathon/common";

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
