# Teams Keep Alive

A Chrome extension that keeps Microsoft Teams web app active by simulating user activity, preventing your status from switching to "Away" — especially useful on multi-monitor setups where Teams may lose focus.

## Features

- **Mouse movement simulation** — periodically dispatches realistic `mousemove` events (every 30 seconds)
- **Keyboard activity simulation** — occasionally simulates harmless Shift key press/release
- **Visibility API override** — prevents Teams from detecting tab/window is hidden
- **Idle Detection API override** — blocks the browser Idle Detection API so Teams never sees you as idle
- **Toggle on/off** — enable or disable via the extension popup at any time

## Installation

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked** and select the project folder.
5. The extension icon will appear in the toolbar — click it to toggle keep-alive on/off.

## File Structure

```
├── manifest.json      # Extension manifest (MV3)
├── content.js         # Content script injected into Teams pages
├── popup.html         # Popup UI for toggling the extension
├── popup.js           # Popup logic
└── icons/             # Extension icons (16/48/128 px)
```

## How It Works

The content script is injected into Microsoft Teams web pages and:

1. Overrides `document.hidden` and `document.visibilityState` to always report the page as visible.
2. Intercepts `visibilitychange` and `blur` events to prevent Teams from detecting focus loss.
3. Replaces the `IdleDetector` API with a stub that always reports the user as active.
4. Periodically dispatches synthetic mouse and keyboard events.

## Permissions

| Permission | Reason |
|---|---|
| `storage` | Persist the enabled/disabled toggle state |
| Host permissions for `teams.microsoft.com` / `teams.live.com` | Inject the content script only on Teams pages |

## License

MIT