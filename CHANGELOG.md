# Changelog

All notable changes to **ROG Gaming Vault** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

### Added
- Custom cybernetic V-shaped emblem (`RogVLogo.jsx` and `public/favicon.svg`) adaptive to Cyber Dark and Moonlight White themes.
- Full **Moonlight White** light theme with header toggle and Settings selector.
- **Dracula Digital Twin Matrix** (`ProfileView.jsx`) featuring a 3D ROG motherboard cyber-city visualizer, interactive district hotspots, ranked telemetry bars, and waveform strips.
- **Game Vault** initialized with 15 titles (including *God of War*, *Red Dead Redemption 2*, *Grand Theft Auto V*, *Cyberpunk 2077*, *Need for Speed: Most Wanted*, and *Far Cry 5*), full in-place game editing, launch HUD simulation, and JSON backup import/export.
- **System Usage & Hardware Telemetry** view with radial gauges, interactive dual-channel Waveform/Spectrum graph, freeze/resume toggle, and thermal/fan/power breakdown cards.
- **Vitest** and **React Testing Library** test suite (`npm run test:coverage`), reproducible screenshot generator (`docs/capture-screenshots.mjs`), `.env.example`, and environment variable overrides (`VITE_GATEWAY_USER`, `VITE_GATEWAY_PASS`, `VITE_TELEMETRY_INTERVAL_MS`).
- Cross-platform GitHub Actions CI matrix (Ubuntu, macOS, Windows on Node 20 and 22), tagged release workflow (`v*`), Dependabot config, and community templates.

### Changed
- Replaced `oxlint` warnings across components and modals so `npm run lint` enforces `--deny-warnings` cleanly.
- Pinned exact dependency versions in `package.json` and removed unused packages (`framer-motion`, `clsx`, `tailwind-merge`) and unused Vite starter assets.
- Updated `SettingsView.jsx` to display the dynamic library title count (`games.length`).

### Fixed
- Fixed relative favicon path (`./favicon.svg`) in `index.html` for GitHub Pages subpath deployments (`/ROG/`).
- Fixed Moonlight White contrast on telemetry containers, polling badges, and text selections.
