import {
  inferenceSchema,
  type InferenceSchema,
  type InferenceResponse,
} from "@yashrajn-cipathon/common";
import axios from "axios";

const API_URL = "http://localhost:3000/api";

chrome.runtime.onMessage.addListener((message, _, sendResponse) => {
  if (message.type !== "REDACT") return;

  (async () => {
    try {
      const payload = inferenceSchema.parse(message.payload);
      const result = await handleRedaction(payload);
      sendResponse(result);
    } catch (err) {
      console.error(err);
      sendResponse({ redacted: "", entities: [], error: String(err) });
    }
  })();

  return true;
});

const handleRedaction = async (
  payload: InferenceSchema,
): Promise<InferenceResponse> => {
  try {
    const response = await axios.post<InferenceResponse>(
      API_URL + "/inference",
      payload,
    );
    return response.data;
  } catch (error) {
    console.error("Error handling redaction:", error);
    return { redacted: payload.text, entities: [] };
  }
};
