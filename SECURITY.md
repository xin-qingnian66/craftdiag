# Security Policy

## Supported Versions

CraftDiag is deployed continuously from `main` as a static web application (`output: "export"`). Security fixes apply to the latest version on `main`.

| Version | Supported          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |
| < 1.1   | :x:                |

## Privacy & Client-Side Architecture

- All crash reports, `latest.log` / `debug.log` files, `level.dat` NBT saves, and `.jar` SHA-1 hashes are processed **100% locally in the user's browser**.
- User files are never uploaded to any CraftDiag backend. The only outbound API requests made by the client are read-only metadata/hash lookups against the public [Modrinth v2 API](https://docs.modrinth.com/api/).
- Shareable Discord/Reddit crash summaries pass through `redactLog()` (`src/lib/crash/analyzer.ts`) to strip OS user paths, IPv4 addresses, and session/access tokens.

## Reporting a Vulnerability

If you discover a security vulnerability (for example, Cross-Site Scripting in log rendering, incomplete PII/token redaction in shareable summaries, or unsafe file parsing):

1. **Do not open a public GitHub Issue** containing exploit payloads or unredacted sensitive data.
2. Please use GitHub's **[Report a vulnerability](https://github.com/xin-qingnian66/craftdiag/security/advisories/new)** (Private Vulnerability Reporting) tab on this repository so we can triage and patch it privately before disclosure.
3. Include minimal reproduction steps and the affected component or parser file. We aim to review reports within 72 hours.
