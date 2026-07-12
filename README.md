# StreamElements

Track [StreamElements](https://streamelements.com/) donations in StreamKit+ via the Astro WebSocket Gateway.

- **Addon id:** `streamelements`
- **Type:** `platform.donation`
- **Minimum StreamKit+:** `1.0.33`

## Setup

1. Install the addon and enable it in **Settings → Addons**.
2. Open the addon settings.
3. Click **Get Token** to open your StreamElements channels page.
4. Copy your **JWT token** from the page and paste it into the **JWT Token** field.
5. The **Channel ID** will be auto-detected from the API. If auto-detection fails, paste your channel ID manually.
6. Click **Reconnect** or restart the addon.

The addon connects to the StreamElements Astro WebSocket and pushes donation events to the dashboard.

## Development

```bash
npm install
npm run build
```

Install the `dist/` folder in StreamKit+ (contains `manifest.json`, worker, and assets).

## Release

Push to the `main` branch or run the **Release addon** GitHub Action manually.
Each push reads `version` from `manifest.json` and creates a GitHub Release when `v{version}` does not exist yet.

Then uploads `main.zip`, `manifest.json`, and the icon.

Docs: [StreamKit+ addon developer docs](https://rocketman-streamkit.github.io/types/)
