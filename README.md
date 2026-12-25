# ROG Gaming Vault (`Armoury Crate HUD`)

[![CI](https://github.com/vipin-dev3/ROG/actions/workflows/ci.yml/badge.svg)](https://github.com/vipin-dev3/ROG/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/vipin-dev3/ROG/actions/workflows/deploy.yml/badge.svg)](https://github.com/vipin-dev3/ROG/actions/workflows/deploy.yml)
![Version](https://img.shields.io/badge/version-v0.1.0-ff0033)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

**A unified ASUS ROG Armoury Crate–inspired gaming vault, interactive hardware telemetry monitor, and Aura Sync HUD built with React, Vite, and Tailwind CSS.**

**Live Deployment:** [`https://vipin-dev3.github.io/ROG/`](https://vipin-dev3.github.io/ROG/)

---

## What Does It Do?

Modern PC gaming libraries are fragmented across Steam, EA App, Ubisoft Connect, Battle.net, PlayStation PC, Rockstar Games, and Xbox Game Pass—while desktop companion suites require heavy background services just to browse your catalog or track performance profiles.

**ROG Gaming Vault** solves that with a zero-backend, browser-native command center:
- Unifies **15 indexed titles** (plus custom user entries) with filterable status tabs, genre/platform selectors, full metadata editing, achievement tracking, and launch simulations.
- Visualizes **live simulated CPU/GPU/Fan/Memory telemetry** across 5 ROG operating profiles (`Windows`, `Silent`, `Performance`, `Turbo`, `Manual`) with Web Audio mechanical feedback.
- Switches seamlessly between **Cyber Dark** and **Moonlight White** themes, custom **Aura Sync** RGB lighting, and an interactive **3D Motherboard Digital Twin Matrix**.

### UI Gallery

| Home Dashboard (Cyber Dark) | Home Dashboard (Moonlight White) |
| :---: | :---: |
| ![Home Dashboard Dark](docs/screenshots/02-home-dashboard-dark.png) | ![Home Dashboard Light](docs/screenshots/03-home-dashboard-light.png) |

| Game Vault Library | System Usage & Hardware Telemetry |
| :---: | :---: |
| ![Game Vault](docs/screenshots/04-game-vault.png) | ![System Telemetry](docs/screenshots/05-system-telemetry.png) |

| Digital Twin Matrix (Dracula Profile) | Security Gateway Terminal |
| :---: | :---: |
| ![Digital Twin Matrix](docs/screenshots/06-digital-twin-matrix.png) | ![Security Gateway](docs/screenshots/01-login-gateway.png) |

> Screenshots are generated reproducibly from the production build via [`docs/capture-screenshots.mjs`](docs/capture-screenshots.mjs).

---

## How Does It Work?

`ROG Gaming Vault` runs entirely client-side as a React 19 single-page application. On startup, [`RogProvider`](src/context/RogContext.jsx) hydrates authentication state, theme preference, operating mode, hardware specs, and the game catalog from `localStorage` (falling back to [`gamesData.js`](src/data/gamesData.js) defaults), drives a periodic telemetry sensor loop, and dispatches UI audio cues through a zero-asset Web Audio synthesizer ([`soundEffects.js`](src/utils/soundEffects.js)).

```mermaid
flowchart TD
  Env["Vite Env (.env.example)"] --> Ctx["RogProvider (src/context/RogContext.jsx)"]
  Defaults["Static Catalog & Specs (src/data/gamesData.js)"] --> Ctx
  Storage["Browser localStorage / sessionStorage"] <--> Ctx
  Ctx --> Auth{"Authenticated?"}
  Auth -- No --> Login["LoginPage (Security Gateway)"]
  Login -- "login()" --> Ctx
  Auth -- Yes --> Shell["Header + Sidebar Shell (App.jsx)"]
  Shell --> Home["DashboardView (3D Laptop & TelemetryCards)"]
  Shell --> Vault["LibraryView + GameCard + Modals"]
  Shell --> Scope["TelemetryView (Radial Gauges & SVG Waveform)"]
  Shell --> Aura["AuraSyncView (RGB Controller)"]
  Shell --> Twin["ProfileView (3D Motherboard Digital Twin)"]
  Shell --> Prefs["SettingsView (Theme, Specs, JSON Backup)"]
  Shell --> Audio["Web Audio Synth (soundEffects.js)"]
```

---

## How Do I Run It?

### Quick Start (< 60 Seconds)

**Prerequisites:** Node.js `>= 20` and `npm`.

```bash
git clone https://github.com/vipin-dev3/ROG.git
cd ROG
npm ci
npm run dev
```

Open `http://localhost:5173` in your browser. To customize local gateway credentials or telemetry polling speed, copy the example env file first:

```bash
cp .env.example .env.local
```

### Production Build & Reproducible Demo Assets

```bash
npm run build
npm run preview
node docs/capture-screenshots.mjs
```

### Command Reference

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR at `http://localhost:5173` |
| `npm run build` | Build minified static assets into `dist/` |
| `npm run preview` | Serve `dist/` locally for production verification |
| `npm run lint` | Run `oxlint --deny-warnings` static analysis (0 warnings allowed) |
| `npm test` | Run Vitest unit and component test suite once |
| `npm run test:coverage` | Run tests and emit V8 coverage reports (`coverage/`) |
| `node docs/capture-screenshots.mjs` | Launch `vite preview` + headless Chromium/Edge to regenerate `docs/screenshots/*.png` |

### Environment Variables (`.env.example`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_GATEWAY_USER` | `Dracula` | Security Gateway login identifier (bundled client-side for local demo use only) |
| `VITE_GATEWAY_PASS` | `Game` | Security Gateway passcode |
| `VITE_TELEMETRY_INTERVAL_MS` | `1800` | Simulated telemetry polling interval in milliseconds (minimum `250`) |

### Operating Profiles

| Profile | CPU Target | GPU TGP | Acoustic Target | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `Windows` | `3800 MHz` | `65 W` | `22.5 dBA` | Balanced OS desktop & battery profile |
| `Silent` | `2400 MHz` | `45 W` | `17.8 dBA` | Whisper-quiet 0dB cooling mode |
| `Performance` | `4650 MHz` | `115 W` | `34.2 dBA` | Calibrated high-framerate gaming |
| `Turbo` | `5400 MHz` | `175 W` | `44.8 dBA` | Maximum TGP & aggressive fan curve |
| `Manual` | `5100 MHz` | `160 W` | `39.5 dBA` | User-tuned PL1/PL2 & GPU clock offsets |

---

## What Did You Build It With?

All dependencies in [`package.json`](package.json) are exact-pinned and verified with `npm audit --audit-level=moderate`:

### Runtime Dependencies

| Package | Version | Justification |
| :--- | :--- | :--- |
| `react` | `19.3.1` | Core declarative UI and Context state architecture |
| `react-dom` | `19.3.1` | Browser DOM rendering and portal/mount target |
| `lucide-react` | `1.61.0` | Tree-shakeable HUD, hardware, and telemetry vector icons |
| `canvas-confetti` | `1.9.4` | Launch completion particle burst inside `GameLaunchOverlay` |

### Development & Testing Dependencies

| Package | Version | Justification |
| :--- | :--- | :--- |
| `vite` | `8.4.6` | Fast ES module dev server and optimized Rollup production bundler |
| `@vitejs/plugin-react` | `6.1.2` | JSX compilation and React Fast Refresh transform |
| `tailwindcss` | `3.4.19` | Utility-first styling with custom ROG color/shadow/animation tokens |
| `postcss` | `8.5.31` | CSS transformation pipeline required by Tailwind CSS |
| `autoprefixer` | `10.6.1` | Automatic vendor prefixing for cross-browser CSS compatibility |
| `oxlint` | `1.89.0` | High-speed static linter enforcing React hook and unused-symbol rules |
| `vitest` | `5.1.2` | Vite-native test runner sharing project config and transforms |
| `@vitest/coverage-v8` | `5.1.2` | Native V8 code coverage reporting (`text`, `json-summary`, `lcov`) |
| `jsdom` | `31.3.0` | Browser DOM environment for headless component tests |
| `@testing-library/react` | `16.3.3` | Behavior-driven React component testing utilities |
| `@testing-library/jest-dom` | `8.0.0` | Semantic DOM assertions (`toBeInTheDocument`, `toHaveClass`) |
| `@testing-library/user-event` | `14.6.15` | Realistic keyboard and pointer user interaction simulation |
| `@types/react` / `@types/react-dom` | `19.3.0` | Editor IntelliSense type definitions for React 19 APIs |

---

## Project Structure

```text
ROG/
├── .github/
│   ├── ISSUE_TEMPLATE/              # Bug report & feature request templates
│   ├── workflows/
│   │   ├── ci.yml                   # GitHub Actions CI (Ubuntu / Node 22 lint, test, build & audit)
│   │   ├── deploy.yml               # Verified GitHub Pages deployment on main
│   │   └── release.yml              # Tagged (v*) dist bundle & SHA256 GitHub Release
│   ├── PULL_REQUEST_TEMPLATE.md     # PR verification checklist
│   └── dependabot.yml               # Weekly npm and GitHub Actions updates
├── docs/
│   ├── screenshots/                 # Regenerated PNG visuals of every main HUD view
│   └── capture-screenshots.mjs      # Zero-dep CDP screenshot generator using vite preview
├── public/
│   ├── assets/rog-cyber-city.jpg    # 3D isometric motherboard city backdrop
│   ├── covers/                      # Local cover artwork for all 15 initial vault titles
│   └── favicon.svg                  # Custom V-shaped ROG emblem tab icon
├── src/
│   ├── components/
│   │   ├── aura/AuraSyncView.jsx    # RGB lighting effect and color palette controller
│   │   ├── auth/LoginPage.jsx       # Security Gateway terminal login screen
│   │   ├── common/
│   │   │   ├── RogSlashes.jsx       # Signature triple crimson diagonal slashes
│   │   │   └── RogVLogo.jsx         # Theme-adaptive cybernetic V-shaped ROG emblem
│   │   ├── dashboard/               # Home view: 3D laptop, 4 usage cards, operating mode dock
│   │   ├── header/Header.jsx        # Title bar, live telemetry strip, audio & theme toggles
│   │   ├── library/                 # Search/filter toolbar, game cards, placeholder vault slots
│   │   ├── modals/                  # Add game, inspect/edit game, launch HUD, manual tuning
│   │   ├── profile/ProfileView.jsx  # 3D motherboard Digital Twin Matrix & ranked metrics
│   │   ├── settings/SettingsView.jsx# Theme switch, specs editor, JSON import/export backup
│   │   ├── sidebar/Sidebar.jsx      # Collapsible navigation rail
│   │   └── telemetry/TelemetryView.jsx # Radial gauges, dual-channel waveform/spectrum graph
│   ├── context/
│   │   ├── RogContext.jsx           # Central state provider, auth, localStorage & telemetry loop
│   │   └── useRog.js                # Context consumer hook
│   ├── data/gamesData.js            # Catalog, system specs, operating modes & device metadata
│   ├── test/                        # Vitest setup + data, audio, context & UI component tests
│   ├── utils/soundEffects.js        # Procedural Web Audio API synthesizer
│   ├── App.jsx                      # Top-level shell and view router
│   ├── index.css                    # Tailwind entry, scanline utilities & Moonlight White rules
│   └── main.jsx                     # React DOM root mount
├── .editorconfig                    # Consistent formatting across editors
├── .env.example                     # Documented environment variable template
├── .gitignore                       # Ignores node_modules, dist, coverage & local env files
├── .oxlintrc.json                   # oxlint plugin and React rule configuration
├── .pre-commit-config.yaml          # Pre-commit hygiene, secret detection, lint & test hooks
├── CHANGELOG.md                     # Keep a Changelog release history
├── CONTRIBUTING.md                  # Development workflow and Conventional Commits guide
├── LICENSE                          # MIT License
├── SECURITY.md                      # Scope notes and private vulnerability reporting policy
├── index.html                       # Document shell with subpath-safe ./favicon.svg
├── package.json                     # Exact pinned dependencies and scripts (v0.1.0)
├── tailwind.config.js               # ROG color palette, fonts & keyframe animations
└── vite.config.js                   # Vite + Vitest + V8 coverage configuration
```

---

## Features & Roadmap

### Current Highlights
- **15 Pre-Indexed Titles** across Steam, PlayStation PC, Battle.net, EA App, Ubisoft Connect, Rockstar Games, and Xbox Game Pass (*God of War*, *RDR2*, *GTA V*, *Cyberpunk 2077*, *Far Cry 5*, *Need for Speed: Most Wanted*, and more)
- **Full CRUD & Persistence** (`localStorage` + JSON Export/Import backup + Factory Reset)
- **Dual Visual Themes** (**Cyber Dark** obsidian/crimson and **Moonlight White** high-contrast slate)
- **Interactive Telemetry Scope** with hover scrubbing, freeze/resume control, and Waveform/Spectrum views
- **Zero-Dependency Web Audio FX** for tactile clicks, mode switches, launch drops, and auth chimes

### Roadmap
- [ ] Optional live hardware telemetry bridge via local WebSocket companion agent
- [ ] Per-game custom keybinding & fan-curve preset export
- [ ] Playable launch timer session history log inside `ProfileView`
- [ ] Keyboard shortcut palette (`Ctrl+K` quick game jump & mode switching)

---

## Contributing & Maintenance

Contributions are welcome! Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request, and check [`CHANGELOG.md`](CHANGELOG.md) for release notes or [`SECURITY.md`](SECURITY.md) for security reporting.

## License

Released under the [MIT License](LICENSE).
