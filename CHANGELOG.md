# Changelog

All notable changes to **CraftDiag** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-15

### Added
- **5 New Fatal Crash Rules** (25 total static guides under `/errors/[slug]`):
  - `region-chunk-corruption`: `EOFException` / `ZipException` corrupted `.mca` region & NBT data.
  - `invalid-heap-32bit-java`: `Invalid maximum heap size` when running 32-bit x86 Java with `>2G` RAM.
  - `datapack-validation-failed`: Broken worldgen / tag registry validation blocking world startup.
  - `optifine-modern-mod-conflict`: OptiFine Mixin crashes alongside Sodium, Embeddium, Iris, or Create.
  - `native-gpu-driver-access-violation`: `EXCEPTION_ACCESS_VIOLATION` inside `atio6axx.dll`, `nvoglv64.dll`, or `igxelpicd64.dll`.
- **Batch `/mods` Updater Enhancements**:
  - Added **Updates Only** toggle to filter large modpacks down to outdated `.jar` files.
  - Added **Copy Update URLs** button to copy all resolved Modrinth `.jar` download links in one click.
- **CI & Open-Source Governance**:
  - Added GitHub Actions CI workflow (`.github/workflows/ci.yml`) running `npm run typecheck`, `npm test` (47 assertions), static export build, and Tailwind v4 CSS chunk validation.
  - Added `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, PR template, and GitHub Issue templates.

## [1.0.0] - 2026-12-14

### Added
- **Crash & Silent Log Analyzer (`/crash-analyzer`)**: 100% browser-local crash signature detection (including Minecraft 26.4 / Java 25 `class file version 69.0`), large `latest.log` / `debug.log` memory streaming for silent OpenGL/Iris/Sodium/Flywheel/Mixin errors, and PII-redacted Discord/Reddit summary cards.
- **Mod Diff & 50/50 Split Helper (`/mod-diff`)**: Before/after `/mods` folder and log comparison, high-risk render/shader mod highlighting, and interactive binary-search troubleshooter.
- **World Mod Finder & Batch SHA-1 Updater (`/mod-finder`)**: Browser-native GZip + binary NBT `level.dat` version detection, Modrinth v2 version-locked `.jar` + dependency downloads, and local SHA-1 `/mods` folder update checker.
- **Server RAM & JVM Flags Calculator (`/ram-calculator`)**: Itemized RAM breakdown and tuned Aikar's G1GC / Java 21–25 Generational ZGC startup flags with container headroom.
- **Internationalization & Guided Tour**: 7 UI languages (`en`, `zh`, `zh-TW`, `ja`, `es`, `pt`, `de`) with `?lang=` override and interactive spotlight cursor tour.
