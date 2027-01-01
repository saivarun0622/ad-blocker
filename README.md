SV's Blocker (Lite)

A lightweight, custom-built Manifest V3 Chrome extension created with React, Vite, and Chrome's declarativeNetRequest API. Designed as a minimal, zero-bloat "Lite" blocker, it combines build-time network domain filtering with targeted popup, redirect, and overlay-trap protection.
Note on Scope ("Lite" Architecture): Unlike comprehensive, multi-ruleset engines such as uBlock Origin Lite—which maintain hundreds of thousands of fine-grained cosmetic, scriptlet, and procedural filter rules across dozens of regional lists—SV's Blocker is intentionally built as a lightweight, single-ruleset extension (rules.json). It handles the vast majority of everyday ads, trackers, pop-unders, and srcdoc click-jack overlays with minimal overhead, though extreme or heavily obfuscated anti-adblock setups may still require a full-scale filter engine.

Features

• Automated Multi-List Network Filtering: Fetches, merges, and deduplicates tens of thousands of known ad and tracking domains from community filter lists (StevenBlack's Unified Hosts, Peter Lowe's Ad Server List, and EasyPrivacy) into rules.json at build time.
• Pattern-Based Third-Party Request Blocking: Intercepts third-party ad paths (/ads/, /pagead/, /banner) across scripts, sub-frames, images, XHR requests, and beacons without breaking first-party assets.
• Unsolicited Tab & Redirect Guard (background.js): Monitors newly spawned navigation targets via chrome.webNavigation and automatically closes spam pop-unders or external ad redirects while preserving manual and same-site tabs.
• In-Page window.open() Interceptor (no-popups.js): Injects into the "MAIN" world at document_start to block automated popups lacking genuine user activation (navigator.userActivation) as well as known ad/popunder URLs.
• Overlay & Click-Jack Trap Remover (no_inscreen_traps.js): Uses a MutationObserver to detect and remove full-screen sandboxed srcdoc verification/click-jack iframes and restore page scrolling.
• Persistent Toggle & Live Badge Counter: Syncs the popup UI directly with Chrome's active declarativeNetRequest rulesets and displays the real-time count of blocked network requests per tab on the toolbar icon.

Project Structure

Show Code
Download diagram SVG

Getting Started


Prerequisites

• Node.js (v18+ recommended for built-in fetch support)
• Google Chrome or any Chromium-based browser

Installation & Build

1. Clone the repositorybash
git clone <your-repository-url>
cd <your-project-folder>
Use code with caution.
2. Install dependenciesbash
npm install
Use code with caution.
3. Generate filter rules and build the extensionbash
npm run build
Use code with caution.
This executes scripts/adblocker.js to build an updated public/rules.json and outputs the packaged extension into dist/.

Loading into Chrome

1. Open Chrome and navigate to chrome://extensions.
2. Enable Developer mode in the top-right corner.
3. Click Load unpacked and select the dist/ folder.
4. Click the SV's Blocker icon in your toolbar and toggle protection ON (blocking starts OFF by default on fresh install).

Updating Filter Lists

To pull the latest domains from upstream blocklists at any time:
bash
npm run build
Use code with caution.
Then open chrome://extensions and click the Reload icon on the SV's Blocker card.