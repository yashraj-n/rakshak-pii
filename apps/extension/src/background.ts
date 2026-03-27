import {
  inferenceSchema,
  type InferenceSchema,
  type InferenceResponse,
} from "@yashrajn-cipathon/common";
import axios from "axios";

const API_URL = "http://localhost:3000/api";
const IGNORE_SITES = [
  "docs.google.com",
  "mail.google.com",
  "calendar.google.com",
  "drive.google.com",
  "photos.google.com",
  "docs.microsoft.com",
  "outlook.com",
  "calendar.microsoft.com",
  "drive.microsoft.com",
  "photos.microsoft.com",
  "onedrive.com",
  "onedrive.live.com",
  "onedrive.live.com/photos",
  "onedrive.live.com/documents",
  "onedrive.live.com/videos",
  "onedrive.live.com/music",
  "onedrive.live.com/pictures",
  "onecompiler.com"
];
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
  if(IGNORE_SITES.some(site => payload.url.includes(site))) {
    console.log("Ignoring redaction for site:", payload.url);
    return { redacted: payload.text, entities: [] };
  }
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
