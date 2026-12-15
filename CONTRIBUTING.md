# Contributing to CraftDiag

Thanks for helping improve CraftDiag. Pull requests for new crash signatures, silent log patterns, translations, and bug fixes are welcome.

## Architecture Constraints

- **100% Client-Side Static Export**: CraftDiag runs as a pure static build (`output: "export"` in `next.config.ts`). Do not introduce server-only API routes, databases, or network calls that upload user logs, world saves, or `.jar` files.
- **Privacy First**: Always pass raw log snippets through `redactLog()` (`src/lib/crash/analyzer.ts`) before generating shareable summaries.
- **Tailwind CSS v4 Static Build**: Keep `turbopack.rules["*.css"]` in `next.config.ts` intact so static CSS chunks compile completely.

## Adding a Crash Rule

Every rule in `src/lib/crash/rules.ts` powers both the client-side Crash Analyzer and an automatically generated static guide page under `/errors/[slug]`.

1. Append or insert a `CrashRule` entry in `src/lib/crash/rules.ts` ordered by `priority` (higher runs first for specific matches before generic fallbacks).
2. Provide a unique `id`, URL `slug`, `category`, `severity`, `patterns` (array of `RegExp`), plain-English `summary`, and actionable `fixes`.
3. *(Optional)* Add a Chinese translation under the matching rule `id` in `src/lib/i18n/translations.ts`.
4. Add a sample snippet in `scripts/verify.ts` (or verify that existing rules don't regress).

## Verification Before Opening a PR

```bash
npm install --legacy-peer-deps
npm run typecheck
npm test
npm run build
```

All checks in `.github/workflows/ci.yml` must pass before merging.
