# Rakshak PII

A monorepo containing a Chrome extension and a Next.js dashboard that work together to detect and redact personally identifiable information (PII) in real time. The extension intercepts text input, paste events, and file drops across all websites, sends the content to a local inference API, and prompts the user to redact detected entities before they leave the browser. The dashboard provides the inference backend, an enterprise admin panel with employee management, activity logs, and domain-level policy control.

PII detection runs entirely on local ONNX models, [piiranha-v1-detect-personal-information](https://huggingface.co/iiiorg/piiranha-v1-detect-personal-information) for named entity recognition and [CodeBERTa-language-id](https://huggingface.co/huggingface/CodeBERTa-language-id) for source code classification, so no user data leaves the network.

![Extension popup showing the shield toggle and live telemetry stats](assets/ext-1.png)

---

## Architecture

The repo is structured as a [Bun workspaces](https://bun.sh/docs/install/workspaces) monorepo with three packages under [`apps/`](apps/):

| Package | Role |
|---|---|
| [`apps/common`](apps/common) | Shared [Zod](https://zod.dev/) schemas and TypeScript types used by both the extension and dashboard |
| [`apps/extension`](apps/extension) | Manifest V3 Chrome extension with a content script, background service worker, and popup UI |
| [`apps/dashboard`](apps/dashboard) | Next.js 16 app providing inference API routes, an enterprise dashboard, and a Prisma + MongoDB data layer |

---

## How It Works

When you type or paste into any text field on any website, the extension's content script intercepts the event before the page sees it. The text is sent to the local Next.js inference API, which runs it through two ONNX models and a set of regex rules. If PII is found, a Shadow DOM overlay appears on the page showing exactly what was detected.

![Redaction overlay showing detected PII entities with confidence scores](assets/redaction-1.png)

Each entity is listed with its classification (pancard, email, phone number, etc.) and a confidence score. You choose to **Redact**, which replaces the PII with labels like `[PANCARD]` and `[EMAIL]`, or **Keep Original** to insert the text as-is.

This also works for images and PDFs. When you drag-and-drop an image or PDF onto a page, the extension sends the file to the server for OCR-based detection and redaction. The server blurs PII regions in images and draws black rectangles over PII in PDFs before the file reaches the page.

![ChatGPT confirming it cannot read the name from a redacted image](assets/image.png)

In enterprise mode, an admin can manage employees through the dashboard, set per-employee allowed domain lists, and review all redaction activity in a central log. The extension syncs domain policies from the server and caches them locally.

---

## Techniques

- **Intercepting paste and input across all pages.** The content script listens for [`paste`](https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event) and [`input`](https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event) events at the document level with the capture phase flag, calls `preventDefault()` to block the original event, runs inference, and then either inserts the original or redacted text. For `contentEditable` elements it uses [`document.execCommand`](https://developer.mozilla.org/en-US/docs/Web/API/Document/execCommand), and for `<input>`/`<textarea>` it mutates `value` directly.

- **Intercepting file drops.** The extension captures [`drop`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/drop_event) events, reads the dropped image or PDF as base64 via [`FileReader.readAsDataURL`](https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL), sends it for server-side redaction, and then re-dispatches a synthetic [`DragEvent`](https://developer.mozilla.org/en-US/docs/Web/API/DragEvent) with the redacted file using a [`DataTransfer`](https://developer.mozilla.org/en-US/docs/Web/API/DataTransfer) object. A `WeakSet` tracks already-handled events to prevent infinite loops.

- **Shadow DOM overlay for redaction prompts.** When PII is detected, the content script injects a prompt into a [`closed Shadow DOM`](https://developer.mozilla.org/en-US/docs/Web/API/Element/attachShadow) attached to a new `<div>`. This isolates the overlay's styles from the host page and prevents the page from accessing or modifying the prompt. The overlay uses a scanline hover animation on entity rows, built with a CSS `::after` pseudo-element and a translating gradient that plays a one-shot animation via [`@keyframes`](https://developer.mozilla.org/en-US/docs/Web/CSS/@keyframes).

- **Debounced typing detection with entity deduplication.** Typed input is debounced at 400ms before inference runs. If the field content has changed between the inference request and the response, the result is silently discarded. A per-entity `dismissedKeys` set (keyed on `entity::word`) prevents repeated prompts for the same detected entity in a single session.

- **Hybrid PII detection pipeline (NER + regex + code classification).** The server-side pipeline runs the ONNX NER model first, then applies a set of regex rules for structured patterns like PAN cards, API keys for OpenAI / Anthropic / Stripe / AWS / GitHub / GitLab / Slack, JWTs, and IPv4/IPv6 with internal/external classification. Regex matches take priority via a span-overlap resolution pass that merges non-overlapping spans from both sources. An optional CodeBERTa classification pass flags entire inputs as source code when the confidence exceeds 90% and the text contains programming-specific characters.

- **BIO-tag grouping for multi-token entities.** NER models emit per-token B/I/O tags. The classification layer strips the `B-`/`I-` prefixes, groups consecutive tokens of the same entity type (allowing up to a 6-token index gap for subword tokenization), and then locates the group within the original text using a sequential string search with a regex fallback that tolerates whitespace and separator differences.

- **PDF redaction pipeline.** PDFs are parsed and rasterized with [pdfjs-dist](https://mozilla.github.io/pdf.js/) and [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas). Text spans are grouped into visual reading lines for contextual PII inference, then opaque black redaction rectangles with white auto-scaled `[ENTITY]` labels are painted onto the high-DPI rendered page canvas and re-assembled into a fresh image-only PDF via [pdf-lib](https://pdf-lib.js.org/) so zero extractable text or metadata remains.

- **Image redaction via separable box blur.** A three-pass separable [box blur](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData) is applied to PII bounding box regions using raw pixel manipulation on an [`ImageData`](https://developer.mozilla.org/en-US/docs/Web/API/ImageData) buffer. Each pass runs a horizontal then vertical averaging kernel across the RGBA channels. Three passes approximate a Gaussian blur.

- **Animated telemetry counters.** The popup uses [`requestAnimationFrame`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) with a quadratic ease-out curve to animate stat counters from their previous value to the new one. Live updates arrive through a [`chrome.storage.onChanged`](https://developer.chrome.com/docs/extensions/reference/api/storage#event-onChanged) listener that triggers the animation whenever the background script increments a counter.

- **CSS noise texture overlay.** Both the extension popup and the redaction overlay use an inline SVG [`feTurbulence`](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feTurbulence) filter encoded as a data URI background image to add a film grain effect without an extra network request. The `fractalNoise` type at a base frequency of 0.8 with 3 octaves creates a fine-grained texture rendered at very low opacity (2-3%).

- **Domain-level bypass with two-tier caching.** The background service worker fetches enterprise-allowed domains from the API once and caches them in memory. The content script reads both enterprise and local allowed domain lists and checks them on every input/paste/drop event. A deduplicating fetch promise prevents concurrent requests to the same endpoint.

- **Popup as a state machine.** The extension popup is implemented as an explicit view-based state machine (`view-setup` → `view-enterprise-key` → `view-dashboard`) with CSS class toggling on `.view` containers. View transitions use a `setTimeout` reflow trick to restart CSS `fade-scale` entrance animations.

---

## Key Technologies

| Technology | Used for |
|---|---|
| [Bun](https://bun.sh/) | Package manager and runtime for the monorepo |
| [Next.js 16](https://nextjs.org/) | Dashboard app with App Router, API routes, and React Server Components |
| [Webpack 5](https://webpack.js.org/) | Bundler for the Chrome extension TypeScript source |
| [Zod v4](https://zod.dev/) | Runtime schema validation for API request/response contracts |
| [@huggingface/transformers](https://huggingface.co/docs/transformers.js) | Loads and runs ONNX NER and text classification models locally in Node.js |
| [onnxruntime-node](https://onnxruntime.ai/) | ONNX execution backend for the Hugging Face pipeline |
| [Tesseract.js](https://tesseract.projectnaptha.com/) | OCR engine for extracting text from images (with `eng.traineddata` bundled) |
| [pdfjs-dist](https://mozilla.github.io/pdf.js/) | Parses text coordinates and rasterizes PDF pages for true text-free redaction |
| [@napi-rs/canvas](https://github.com/Brooooooklyn/canvas) | Renders rasterized PDF pages and paints opaque redaction boxes server-side |
| [pdf-lib](https://pdf-lib.js.org/) | Rebuilds a clean image-only redacted PDF document |
| [canvas](https://github.com/Automattic/node-canvas) | Node.js Canvas implementation for server-side image pixel manipulation |
| [Prisma](https://www.prisma.io/) | ORM for MongoDB, managing User, Employee, and ActivityLog models |
| [TanStack React Query](https://tanstack.com/query) | Server state management in the dashboard |
| [TanStack React Table](https://tanstack.com/table) | Headless table rendering for employee and activity data |
| [Recharts](https://recharts.org/) | Chart visualizations on the dashboard overview page |
| [Framer Motion](https://motion.dev/) | Animation library for dashboard UI transitions |
| [shadcn/ui](https://ui.shadcn.com/) | Component primitives for the dashboard |
| [Resend](https://resend.com/) | Transactional email API for digest reports and verification emails |

---

## Project Structure

```text
rakshak-pii/
├── assets/
├── apps/
│   ├── common/
│   ├── dashboard/
│   │   ├── models/
│   │   ├── prisma/
│   │   ├── public/
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/
│   │       │   ├── (dashboard)/
│   │       │   ├── api/
│   │       │   │   ├── admin/
│   │       │   │   ├── auth/
│   │       │   │   ├── cron/
│   │       │   │   ├── employee/
│   │       │   │   ├── inference/
│   │       │   │   └── log/
│   │       │   └── test/
│   │       ├── components/
│   │       │   ├── 21st/
│   │       │   ├── aceternity/
│   │       │   ├── dashboard/
│   │       │   ├── layout/
│   │       │   ├── reactbits/
│   │       │   └── ui/
│   │       └── lib/
│   │           ├── activity/
│   │           ├── auth/
│   │           ├── employee/
│   │           └── settings/
│   └── extension/
│       ├── public/
│       └── src/
└── package.json
```

- **`assets/`** — Screenshots and images used in documentation.
- **`apps/common`** — Shared Zod schemas and TypeScript types consumed as a workspace dependency by both the extension and dashboard.
- **`apps/dashboard/models`** — Python conversion scripts and ONNX model files for piiranha and CodeBERTa.
- **`apps/dashboard/prisma`** — Prisma schema targeting MongoDB with User, Employee, and ActivityLog models.
- **`apps/dashboard/src/app/api/inference`** — API routes for text, image, and PDF PII inference.
- **`apps/dashboard/src/app/(auth)`** — Login and signup pages for the enterprise dashboard.
- **`apps/dashboard/src/app/(dashboard)`** — Dashboard pages for overview, employees, activity logs, and settings.
- **`apps/dashboard/src/components`** — UI components organized by source library (shadcn, Aceternity, ReactBits, 21st.dev).
- **`apps/dashboard/src/lib`** — Server-side logic for inference, classification, PDF/image redaction, auth, and data access.
- **`apps/extension/src`** — Content script, background service worker, popup state machine, and inference client.
- **`apps/extension/public`** — Manifest V3 config, popup HTML, extension icons, and compiled Tailwind CSS.

---

## License

This project is licensed under the [Apache License 2.0](LICENSE).
