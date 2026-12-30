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
interface LogActivityPayload {
  enterpriseCode: string;
  payload: string;
  type: 'paste' | 'type';
  detectionType: string;
  probability: number;
  status: 'blocked' | 'allowed';
}

async function handleLogActivity(data: LogActivityPayload): Promise<{ success: boolean }> {
  const { enterpriseCode, ...body } = data;
  const response = await axios.post(
    API_URL + '/log',
    body,
    { headers: { 'X-Enterprise-Code': enterpriseCode } },
  );
  return response.data;
}
/* ── Allowed Domains Cache (enterprise mode) ────────────────── */

const ALLOWED_DOMAINS_TTL_MS = 60_000;
let cachedAllowedDomains: { code: string; domains: string[]; fetchedAt: number } | null = null;
let domainsFetchPromise: Promise<string[]> | null = null;

async function fetchAllowedDomains(enterpriseCode: string): Promise<string[]> {
  try {
    const response = await axios.get(
      `${API_URL}/employee/domains`,
      { params: { code: enterpriseCode } },
    );
    const domains = response.data?.allowedDomains ?? [];
    cachedAllowedDomains = { code: enterpriseCode, domains, fetchedAt: Date.now() };
    // Write sync timestamp for popup display
    chrome.storage.local.set({ lastPolicySyncedAt: new Date().toISOString() });
    console.log('[RakshaNetra BG] Fetched allowed domains:', domains);
    return domains;
  } catch (err) {
    console.error('[RakshaNetra BG] Failed to fetch allowed domains:', err);
    return [];
  }
}

function getAllowedDomains(enterpriseCode: string): Promise<string[]> {
  if (
    cachedAllowedDomains !== null &&
    cachedAllowedDomains.code === enterpriseCode &&
    Date.now() - cachedAllowedDomains.fetchedAt < ALLOWED_DOMAINS_TTL_MS
  ) {
    return Promise.resolve(cachedAllowedDomains.domains);
  }
  if (!domainsFetchPromise) {
    domainsFetchPromise = fetchAllowedDomains(enterpriseCode).then(
      (result) => { domainsFetchPromise = null; return result; },
      (err) => { domainsFetchPromise = null; throw err; },
    );
  }
  return domainsFetchPromise as Promise<string[]>;
}

chrome.runtime.onMessage.addListener((message, _, sendResponse) => {
  if (message.type === 'TOGGLE_PROTECTION') {
    sendResponse({ success: true, enabled: message.enabled !== false });
    return false;
  }

  if (message.type === 'FETCH_ALLOWED_DOMAINS') {
    (async () => {
      try {
        const domains = await getAllowedDomains(message.enterpriseCode);
        sendResponse({ success: true, allowedDomains: domains });
      } catch (err) {
        console.error('[RakshaNetra BG] FETCH_ALLOWED_DOMAINS error:', err);
        sendResponse({ success: false, allowedDomains: [] });
      }
    })();
    return true;
  }

  if (message.type === 'CHECK_SITE_STATUS') {
    (async () => {
      try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const tabUrl = tabs[0]?.url ?? '';
        let hostname = '';
        try { hostname = new URL(tabUrl).hostname; } catch { /* ignore invalid urls */ }

        const data = await chrome.storage.local.get(['mode', 'enterpriseKey', 'localAllowedDomains']);
        let isBypassed = false;

        if (data.mode === 'local' && Array.isArray(data.localAllowedDomains)) {
          isBypassed = data.localAllowedDomains.some(
            (d: string) => hostname === d || hostname.endsWith('.' + d)
          );
        } else if (data.mode === 'enterprise' && data.enterpriseKey) {
          const domains = await getAllowedDomains(data.enterpriseKey as string);
          isBypassed = domains.some(
            (d: string) => hostname === d || hostname.endsWith('.' + d)
          );
        }

        // Also check hardcoded ignore list
        if (!isBypassed) {
          isBypassed = IGNORE_SITES.some(site => tabUrl.includes(site));
        }

        sendResponse({ hostname, isBypassed });
      } catch (err) {
        console.error('[RakshaNetra BG] CHECK_SITE_STATUS error:', err);
        sendResponse({ hostname: '', isBypassed: false });
      }
    })();
    return true;
  }

  if (message.type === 'LOG_ACTIVITY') {
    (async () => {
      try {
        const result = await handleLogActivity(message.payload as LogActivityPayload);
        sendResponse(result);
      } catch (err) {
        console.error('Activity log failed:', err);
        sendResponse({ success: false, error: String(err) });
      }
    })();
    return true;
  }

  if (message.type === "REDACT_IMAGE") {
    (async () => {
      try {
        const response = await fetch(`${API_URL}/inference/image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: message.payload })
        });

        if (!response.ok) {
          console.error("Image inference error:", await response.text());
          sendResponse({ success: false });
          return;
        }

        const headerEntities = response.headers.get("x-detected-entities");
        let entities = [];
        if (headerEntities) {
          try {
            entities = JSON.parse(atob(headerEntities));
          } catch (e) {
            console.warn("Failed to parse header entities", e);
          }
        }

        const blob = await response.blob();
        const arrayBuffer = await blob.arrayBuffer();
        let binary = '';
        const bytes = new Uint8Array(arrayBuffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Str = btoa(binary);
        const imageBase64 = `data:image/png;base64,${base64Str}`;
        sendResponse({ success: true, imageBase64, entities });
      } catch (err) {
        console.error("Image inference failed:", err);
        sendResponse({ success: false, error: String(err) });
      }
    })();
    return true;
  }

  if (message.type === "REDACT_PDF") {
    (async () => {
      try {
        const response = await fetch(`${API_URL}/inference/pdf`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pdf: message.payload })
        });

        if (!response.ok) {
          console.error("PDF inference error:", await response.text());
          sendResponse({ success: false });
          return;
        }

        const headerEntities = response.headers.get("x-detected-entities");
        let entities: unknown[] = [];
        if (headerEntities) {
          try {
            entities = JSON.parse(atob(headerEntities));
          } catch (e) {
            console.warn("Failed to parse PDF header entities", e);
          }
        }

        const blob = await response.blob();
        const arrayBuffer = await blob.arrayBuffer();
        let binary = '';
        const bytes = new Uint8Array(arrayBuffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Str = btoa(binary);
        const pdfBase64 = `data:application/pdf;base64,${base64Str}`;
        sendResponse({ success: true, pdfBase64, entities });
      } catch (err) {
        console.error("PDF inference failed:", err);
        sendResponse({ success: false, error: String(err) });
      }
    })();
    return true;
  }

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
