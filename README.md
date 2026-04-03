# Pinpoint

A Chrome extension for annotating UI problems and exporting AI-ready fix prompts.

Pick any element on a page, describe the issue, and export a structured Markdown prompt with full element context (selector, component name, computed styles, text content) — ready to paste into ChatGPT, Claude, or any AI assistant.

---

## Features

- **Element picker** — click any element on any webpage to select it
- **Annotation notes** — describe the UI issue for each selected element
- **Element context** — automatically captures CSS selector, component name, computed styles, and inner text
- **Sidebar panel** — view, manage, and scroll to all annotations for the current page
- **AI-ready export** — copies a structured Markdown prompt to your clipboard with one click
- **Per-annotation copy** — export individual annotations without copying the entire session
- **Persistent storage** — annotations are saved per URL using `chrome.storage.local`
- **Keyboard shortcuts** — `Alt+Shift+S` to toggle picker, `Alt+Shift+P` to toggle sidebar

---

## Example Output

When you click **Copy prompt**, Pinpoint copies a prompt like this to your clipboard:

```markdown
# UI Review — https://example.com/dashboard
Generated: 2026-04-03 | 2 annotation(s)

---

### [1]
**Element:** `.btn.btn-primary`
**Component:** `<Button />`
**Computed styles:** bg: rgb(0, 123, 255) | color: rgb(255, 255, 255) | font: 16px Inter
**Current text:** "Submit"

**Fix requested:** Button color doesn't meet WCAG AA contrast ratio against the white background in the header area.

---
```

Paste this directly into an AI chat to get actionable fix suggestions with full context.

---

## Installation

### From source

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/pinpoint.git
   cd pinpoint
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Open `chrome://extensions`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked**
   - Select the `dist/` folder

### Development

```bash
npm run dev
```

Vite will watch for changes and rebuild automatically. Reload the extension in `chrome://extensions` after each build.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Alt+Shift+S` | Toggle element picker |
| `Alt+Shift+P` | Toggle sidebar |

Shortcuts can be customized at `chrome://extensions/shortcuts`.

---

## Tech Stack

- **TypeScript** — fully typed source
- **Vite** + **@crxjs/vite-plugin** — fast builds with native Chrome extension support
- **Chrome Extension Manifest V3**
- **Shadow DOM** — UI is isolated from the host page's styles

---

## Project Structure

```
src/
├── background/
│   └── service-worker.ts   # Extension service worker
├── content/
│   ├── index.ts            # Content script entry point
│   ├── fab.ts              # Floating action button
│   ├── picker.ts           # Element picker logic
│   ├── popup.ts            # Annotation input popup
│   ├── sidebar.ts          # Annotations sidebar panel
│   ├── overlay.ts          # Element highlight overlay
│   ├── context.ts          # Element context extraction
│   ├── exporter.ts         # Markdown prompt builder
│   └── styles.ts           # Injected styles
├── popup/
│   └── index.ts            # Extension toolbar popup
└── shared/
    ├── types.ts            # Shared TypeScript types
    ├── constants.ts        # Shared constants
    └── storage.ts          # Chrome storage helpers
```

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

---

## License

[MIT](LICENSE)
