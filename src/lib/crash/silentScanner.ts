import { SilentDiagnostics, SilentFinding } from "./types";

const RENDER_KEYWORDS =
  /(OpenGL (?:debug|error)|GL_INVALID_|1282|1281|Shader (?:compilation|link|pack)|Iris|Oculus|Sodium|Embeddium|Rubidium|Flywheel|VertexBuffer|RenderSystem|Blaze3D|Framebuffer|GLSL|Program .* failed|wakes|simple_?clouds|sable|distanthorizons)/i;

const MIXIN_KEYWORDS =
  /(Mixin|@Inject|@Redirect|@Modify|Error loading class|InjectionError|spongepowered\.asm)/i;

const SKIPPED_KEYWORDS =
  /(Skipping|Failed to load (?:datapack|pack|mod|recipe|tag|loot)|Ignoring missing|Mod .* (?:failed|disabled|skipped)|Could not load mod)/i;

const VISUAL_MOD_HINTS = [
  "iris",
  "oculus",
  "sodium",
  "embeddium",
  "rubidium",
  "flywheel",
  "simpleclouds",
  "simple_clouds",
  "wakes",
  "sable",
  "distanthorizons",
  "entityculling",
  "immediatelyfast",
  "indium",
  "continuity",
  "physicsmod",
  "nvidium",
  "vulkanmod",
  "optifine",
  "shader",
];

function extractSuspectsFromLine(line: string): string[] {
  const found = new Set<string>();

  const jars = line.match(/[A-Za-z0-9_.-]+\.jar/g) || [];
  for (const j of jars) {
    if (!/^(minecraft|server|fabric-server|neoforge|forge)/i.test(j)) {
      found.add(j);
    }
  }

  const mixinMod = line.match(/from mod ([a-z0-9_-]+)/i);
  if (mixinMod?.[1]) found.add(mixinMod[1]);

  const mixinJson = line.match(/([a-z0-9_-]+)\.mixins\.json|mixins\.([a-z0-9_-]+)\.json/i);
  if (mixinJson?.[1]) found.add(mixinJson[1]);
  if (mixinJson?.[2]) found.add(mixinJson[2]);

  const lower = line.toLowerCase();
  for (const mod of VISUAL_MOD_HINTS) {
    if (lower.includes(mod)) {
      found.add(mod);
    }
  }

  return Array.from(found).slice(0, 4);
}

/**
 * Fast, memory-safe scanner designed for massive latest.log & debug.log files.
 * Strips noisy [INFO]/[DEBUG] startup chatter and surfaces hidden render/shader,
 * Mixin, and silently skipped mod/datapack warnings.
 */
export function scanSilentLogIssues(sanitizedLog: string): SilentDiagnostics {
  const lines = sanitizedLog.split(/\r?\n/);
  const totalLinesScanned = lines.length;

  let errorCount = 0;
  let warnCount = 0;

  const renderWarnings: SilentFinding[] = [];
  const mixinWarnings: SilentFinding[] = [];
  const skippedItems: SilentFinding[] = [];
  const otherErrors: SilentFinding[] = [];
  const visualModSet = new Set<string>();
  const seenSignatures = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    if (!rawLine || rawLine.length < 8) continue;

    const isError =
      /(\/ERROR\]|\/FATAL\]|\[ERROR\]|\[FATAL\]|OpenGL Error|GL_INVALID_|Shader compilation failed)/i.test(
        rawLine
      );
    const isWarn = !isError && /(\/WARN\]|\[WARN\])/i.test(rawLine);

    if (!isError && !isWarn) continue;

    if (isError) errorCount++;
    else warnCount++;

    // Deduplicate repeating per-frame OpenGL/Render spam (e.g. 5,000 identical GL 1282 lines)
    const cleanText = rawLine.trim();
    const dedupeKey = cleanText
      .replace(/^\[\d{2}:\d{2}:\d{2}(?:\.\d+)?\]\s*/, "")
      .slice(0, 110);
    if (seenSignatures.has(dedupeKey)) continue;
    seenSignatures.add(dedupeKey);

    const level: "ERROR" | "WARN" = isError ? "ERROR" : "WARN";
    const suspects = extractSuspectsFromLine(cleanText);
    const truncated =
      cleanText.length > 260 ? `${cleanText.slice(0, 260)}...` : cleanText;

    if (RENDER_KEYWORDS.test(cleanText)) {
      for (const s of suspects) visualModSet.add(s);
      if (renderWarnings.length < 15) {
        renderWarnings.push({
          kind: "render",
          lineNumber: i + 1,
          level,
          text: truncated,
          suspectedMods: suspects,
        });
      }
    } else if (MIXIN_KEYWORDS.test(cleanText)) {
      if (mixinWarnings.length < 15) {
        mixinWarnings.push({
          kind: "mixin",
          lineNumber: i + 1,
          level,
          text: truncated,
          suspectedMods: suspects,
        });
      }
    } else if (SKIPPED_KEYWORDS.test(cleanText)) {
      if (skippedItems.length < 15) {
        skippedItems.push({
          kind: "skipped",
          lineNumber: i + 1,
          level,
          text: truncated,
          suspectedMods: suspects,
        });
      }
    } else if (isError && otherErrors.length < 12) {
      otherErrors.push({
        kind: "error",
        lineNumber: i + 1,
        level,
        text: truncated,
        suspectedMods: suspects,
      });
    }
  }

  const keptTotal =
    renderWarnings.length +
    mixinWarnings.length +
    skippedItems.length +
    otherErrors.length;
  const noiseLinesFiltered = Math.max(0, totalLinesScanned - keptTotal);
  const suspectedVisualMods = Array.from(visualModSet).slice(0, 8);

  const recommendations: string[] = [];
  if (renderWarnings.length > 0) {
    recommendations.push(
      "Disable your shader pack first (Iris / Oculus) and test in vanilla rendering to see if visual glitches or OpenGL errors disappear."
    );
    if (
      suspectedVisualMods.some((m) =>
        ["flywheel", "iris", "oculus", "sodium", "embeddium"].includes(
          m.toLowerCase()
        )
      )
    ) {
      recommendations.push(
        "Flywheel / Sodium / Iris backend conflict detected — try switching Flywheel backend (`/flywheel backend off` or `instancing`) or updating Iris/Sodium together."
      );
    }
    recommendations.push(
      "Use our Mod Diff & Binary Search tab to isolate visual mods (Simple Clouds, Wakes, Sable, Entity Culling) in a few quick splits."
    );
  }
  if (mixinWarnings.length > 0) {
    recommendations.push(
      "Silent Mixin warnings mean a mod failed to hook into Minecraft without hard-crashing — check the flagged mod(s) for version updates or incompatibilities."
    );
  }
  if (skippedItems.length > 0) {
    recommendations.push(
      "One or more mods or datapacks were silently skipped during load. Verify their Minecraft version and required library dependencies."
    );
  }
  if (recommendations.length === 0 && otherErrors.length > 0) {
    recommendations.push(
      "Non-fatal [ERROR] lines were found in your log. Review the filtered lines below or copy the sanitized Discord card for targeted help."
    );
  }

  return {
    totalLinesScanned,
    noiseLinesFiltered,
    errorCount,
    warnCount,
    renderWarnings,
    mixinWarnings,
    skippedItems,
    otherErrors,
    suspectedVisualMods,
    recommendations,
  };
}
