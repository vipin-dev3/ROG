# Contributing to ROG Gaming Vault

Thank you for your interest in contributing to **ROG Gaming Vault**!

## Development Setup

```bash
git clone https://github.com/vipin-dev3/ROG.git
cd ROG
npm ci
cp .env.example .env.local
npm run dev
```

## Quality Checks

Before opening a pull request, verify that all checks pass locally:

```bash
npm run lint           # Must pass with 0 warnings and 0 errors
npm run test:coverage  # Vitest + React Testing Library suite
npm run build          # Production Vite bundle verification
```

If your change alters visible UI layout or styling, regenerate the documentation screenshots:

```bash
npm run build
node docs/capture-screenshots.mjs
```

## Commit Style

This repository uses [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New features or game additions
- `fix:` — Bug fixes or contrast/UI corrections
- `docs:` — Documentation or screenshot updates
- `test:` — Test additions or test harness updates
- `ci:` — GitHub Actions, Dependabot, or release changes
- `chore:` — Tooling, dependency pinning, or maintenance

Explain *why* a change is needed in the commit message whenever non-obvious.

## Pull Request Process

1. Create a focused branch from `main`.
2. Add or update unit/component tests for any changed logic or UI behavior.
3. Keep changes scoped and free of unused imports, dead assets, or hardcoded secrets.
4. Fill out the pull request template and link any relevant issue.
