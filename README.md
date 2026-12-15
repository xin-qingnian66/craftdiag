# CraftDiag

Client-side Minecraft log analyzer, mod diff / 50-50 troubleshooter, Modrinth version matcher, and server RAM & JVM flags calculator — updated for **Minecraft 26.4 (Java 25)**.

**Live site:** https://craftdiag.pages.dev

All log parsing, privacy redaction, `level.dat` GZip/NBT decoding, and `.jar` SHA-1 hashing run **100% locally in your browser**. Your logs, saves, and mod files are never uploaded to a server.

## Features

- **Crash & Log Analyzer (`/crash-analyzer`)**
  - Detects 20 common fatal issues across Fabric, NeoForge, Forge, Paper/Purpur, and Vanilla (including MC 26.4 Java 25 `class file version 69.0`, OOM, client-only mods on servers, missing dependencies, Mixin conflicts, Watchdog timeouts, ticking entities).
  - Scans large `latest.log` / `debug.log` files in memory to surface silent OpenGL / Iris / Sodium / Flywheel render warnings, silent Mixin failures, and skipped datapacks when no crash report is generated.
  - Generates privacy-sanitized Discord/Reddit summaries with local paths, usernames, IPs, and session tokens stripped.
- **Mod Diff & 50/50 Split (`/mod-diff`)**
  - Compare before/after `/mods` folders, `.jar` lists, or `latest.log` files to view Added, Updated, and Removed mods.
  - Automatically flags common render/shader/visual mods (`Iris`, `Oculus`, `Sodium`, `Flywheel`, `Simple Clouds`, `Wakes`, `Sable`, `Distant Horizons`, etc.).
  - Interactive 50/50 split helper to isolate a broken mod in 4–6 launches.
- **World Mod Finder & Batch `/mods` Updater (`/mod-finder`)**
  - Drop a world folder or `level.dat` to read the exact MC version and loader locally, then search and download exact-matching `.jar` files (+ required dependencies) via the public Modrinth API v2.
  - Drop an entire `/mods` folder to compute local SHA-1 digests and batch-check for updates or cross-version compatibility on Modrinth.
- **Server RAM & JVM Flags Calculator (`/ram-calculator`)**
  - Itemized RAM breakdown (base, concurrent players scaled by view distance, mod/plugin load, worldgen/OS buffer).
  - Generates tuned **Aikar's Flags (G1GC)** for <=12 GB and **Generational ZGC** for 16 GB+ (Java 21 / Java 25) with optional container headroom for Pterodactyl/Docker.
- **7 UI Languages**: English, 简体中文, 繁體中文, 日本語, Español, Português, Deutsch (supports `?lang=en` query override).

## Local Development

```bash
npm install
npm run dev
```

## Testing & Static Build

```bash
# Run automated verification suite (rules, silent log scanner, mod diff, NBT parser, Modrinth API, SHA-1)
npx tsx scripts/verify.ts

# Static export to out/ (deployed via Cloudflare Pages)
npm run build
```

## License

MIT
