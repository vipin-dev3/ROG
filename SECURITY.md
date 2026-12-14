# Security Policy

## Scope

ROG Gaming Vault is a static client-side single-page application (SPA) running entirely in the browser with `localStorage` persistence and simulated telemetry. Because Vite bundles `VITE_*` environment variables into static client assets at build time, do **not** store real credentials or production secrets inside `.env` files or client code.

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |
| < 0.1.0 | :x:                |

## Reporting a Vulnerability

If you discover a security issue (such as a dependency vulnerability, XSS vector in imported JSON vault backups, or workflow misconfiguration):

1. **Do not** open a public issue with exploit details.
2. Open a private GitHub Security Advisory via the **Security -> Advisories** tab on [vipin-dev3/ROG](https://github.com/vipin-dev3/ROG/security/advisories).
3. Include steps to reproduce and the affected file or workflow.

Dependency vulnerabilities are also monitored weekly via Dependabot and scanned on every CI run with `npm audit --audit-level=moderate`.
