## Summary

<!-- Briefly describe what this PR adds or fixes -->

## Type of Change

- [ ] New crash rule (`src/lib/crash/rules.ts` + `/errors/[slug]`)
- [ ] Silent `latest.log` / `debug.log` pattern (`src/lib/crash/silentScanner.ts`)
- [ ] Mod Diff / Modrinth Finder / Batch Updater improvement
- [ ] RAM & JVM Flags calculation update
- [ ] UI / Translation (`src/lib/i18n/`) / Documentation fix

## Checklist

- [ ] Keeps 100% client-side static export (`output: "export"`) — no user files uploaded to external servers
- [ ] Any raw log output shown in shareable cards passes through `redactLog()`
- [ ] `npm run typecheck` passes
- [ ] `npm test` passes
- [ ] `npm run build` succeeds and `out/_next/static/chunks/*.css` compiles completely (>25 KB)
