export type RiskCategory = "render" | "engine" | "none";

export interface ModEntry {
  key: string; // Normalized mod identifier for matching across versions
  displayName: string; // Human-friendly name or raw filename
  version: string; // Extracted version string (or "unknown")
  rawName: string; // Original filename or log entry
  risk: RiskCategory;
  riskReason?: string;
}

export interface ModUpdateEntry {
  key: string;
  displayName: string;
  oldVersion: string;
  newVersion: string;
  oldRaw: string;
  newRaw: string;
  risk: RiskCategory;
  riskReason?: string;
}

export interface ModDiffResult {
  beforeCount: number;
  afterCount: number;
  added: ModEntry[];
  removed: ModEntry[];
  updated: ModUpdateEntry[];
  unchangedCount: number;
  renderRiskCount: number;
}

const KNOWN_RENDER_MODS: { match: RegExp; reason: string; kind: RiskCategory }[] = [
  { match: /\b(iris|oculus)\b/i, reason: "Shader loader", kind: "render" },
  { match: /\b(sodium|embeddium|rubidium|optifine|vulkanmod|nvidium)\b/i, reason: "Core renderer replacement", kind: "render" },
  { match: /\b(flywheel|vanillin)\b/i, reason: "Instanced rendering backend", kind: "render" },
  { match: /simple[ _-]?clouds/i, reason: "Custom sky/cloud renderer", kind: "render" },
  { match: /\bwakes\b|wakes[ _-]?reforged/i, reason: "Water wake particle/shader", kind: "render" },
  { match: /\bsable\b/i, reason: "Visual/physics render hook", kind: "render" },
  { match: /distant[ _-]?horizons|voxy|bobby/i, reason: "LOD chunk renderer", kind: "render" },
  { match: /entity[ _-]?culling|moreculling|immediately[ _-]?fast/i, reason: "Render culling / batching", kind: "render" },
  { match: /\b(indium|continuity|polytone|fusion|ctm)\b/i, reason: "Connected textures / Fabric render API", kind: "render" },
  { match: /physics[ _-]?mod|subtle[ _-]?effects|visuality|particle[ _-]?rain|falling[ _-]?leaves|better[ _-]?foliage|presence[ _-]?footsteps/i, reason: "Particles / visual FX", kind: "render" },
  { match: /dynamic[ _-]?lights|lambdynamiclights|ryoamiclights|starlight|scalpel/i, reason: "Lighting engine", kind: "render" },
  { match: /entity[ _-]?(model|texture)[ _-]?features|\b(emf|etf)\b|fresh[ _-]?animations|first[ _-]?person/i, reason: "Entity model/animation renderer", kind: "render" },
  { match: /\b(c2me|modernfix|ferritecore|lithium|radium|canary|noisium)\b/i, reason: "Engine / chunk optimization", kind: "engine" },
  { match: /(shader|render|cloud|shadow|light|cull|glint|bloom|fog|skybox)/i, reason: "Graphics / visual keyword", kind: "render" },
];

export function detectModRisk(nameOrKey: string): {
  risk: RiskCategory;
  riskReason?: string;
} {
  for (const rule of KNOWN_RENDER_MODS) {
    if (rule.match.test(nameOrKey)) {
      return { risk: rule.kind, riskReason: rule.reason };
    }
  }
  return { risk: "none" };
}

/**
 * Splits a Minecraft mod .jar filename into a stable normalized key + version.
 * Examples:
 *  - sodium-fabric-0.6.13+mc1.21.4.jar -> { key: "sodium", displayName: "sodium", version: "0.6.13+mc1.21.4" }
 *  - SimpleClouds-1.21.1-0.7.2.jar     -> { key: "simpleclouds", displayName: "SimpleClouds", version: "1.21.1-0.7.2" }
 *  - wakes-reforged-neoforge-1.2.0.jar -> { key: "wakes-reforged", displayName: "wakes-reforged", version: "1.2.0" }
 */
export function parseJarFilename(filename: string): ModEntry {
  const cleanFile = filename.trim().split(/[\\/]/).pop() || filename.trim();
  const base = cleanFile.replace(/\.jar(\.disabled)?$/i, "");

  // Find first version-like boundary: -v1.2, -1.20.1, _1.2, +mc1.21, -mc1.21
  const verMatch = base.match(/[-_+](?:mc)?v?(\d+\.\d+.*)$/i);
  let rawNamePart = base;
  let version = "unknown";

  if (verMatch && typeof verMatch.index === "number" && verMatch.index > 0) {
    rawNamePart = base.slice(0, verMatch.index);
    version = verMatch[1];
  }

  // Strip trailing loader tags so "sodium-fabric" and "sodium-neoforge" normalize cleanly
  const cleanedName = rawNamePart
    .replace(/[-_+](fabric|neoforge|forge|quilt|universal|common|mod|mc\d[\d.]*)$/gi, "")
    .replace(/[-_+](fabric|neoforge|forge|quilt)$/gi, "")
    .trim();

  const displayName = cleanedName || rawNamePart || base;
  const key = displayName.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const { risk, riskReason } = detectModRisk(`${displayName} ${cleanFile}`);

  return {
    key: key || base.toLowerCase(),
    displayName,
    version,
    rawName: cleanFile,
    risk,
    riskReason,
  };
}

/**
 * Parses mod list from:
 *  1) List of .jar filenames (from dropped /mods folder)
 *  2) Fabric latest.log / crash-report (`- modid 1.2.3`)
 *  3) Forge / NeoForge table rows (`file.jar |DisplayName |modid |1.2.3`)
 *  4) Plain newline list of mod names
 */
export function parseModListFromText(text: string): ModEntry[] {
  const lines = text.split(/\r?\n/);
  const map = new Map<string, ModEntry>();

  const ignoreIds = new Set([
    "minecraft",
    "java",
    "fabricloader",
    "mixinextras",
    "forge",
    "neoforge",
    "fml",
  ]);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Pattern 1: Forge / NeoForge table line: `file.jar |Mod Name |modid |1.2.3 |DONE`
    if (line.includes("|") && /\.jar/i.test(line)) {
      const cols = line.split("|").map((c) => c.trim());
      if (cols.length >= 4 && cols[0].endsWith(".jar")) {
        const modId = cols[2].toLowerCase();
        if (!ignoreIds.has(modId) && modId.length > 1) {
          const displayName = cols[1] || modId;
          const version = cols[3] || "unknown";
          const { risk, riskReason } = detectModRisk(`${displayName} ${modId} ${cols[0]}`);
          map.set(modId.replace(/[^a-z0-9]+/g, ""), {
            key: modId.replace(/[^a-z0-9]+/g, ""),
            displayName,
            version,
            rawName: cols[0],
            risk,
            riskReason,
          });
          continue;
        }
      }
    }

    // Pattern 2: Fabric mod list line: `- sodium 0.6.13` or `\-- sodium 0.6.13`
    const fabricMatch = line.match(/^(?:[\\|-]+\s+)([a-z0-9_-]{2,})\s+([0-9][^\s]*)$/i);
    if (fabricMatch) {
      const modId = fabricMatch[1].toLowerCase();
      if (!ignoreIds.has(modId)) {
        const version = fabricMatch[2];
        const key = modId.replace(/[^a-z0-9]+/g, "");
        const { risk, riskReason } = detectModRisk(modId);
        map.set(key, {
          key,
          displayName: modId,
          version,
          rawName: `${modId} ${version}`,
          risk,
          riskReason,
        });
        continue;
      }
    }

    // Pattern 3: Line containing .jar filenames (folder drop or log jar references, supports +mc1.21.4)
    if (/\.jar(\.disabled)?$/i.test(line) || /[A-Za-z0-9_.+-]+\.jar\b/.test(line)) {
      const jars = line.match(/[A-Za-z0-9_.+-]+\.jar(?:\.disabled)?/g) || [];
      for (const jar of jars) {
        if (/^(minecraft|server|paper|purpur|neoforge|forge|fabric-server)/i.test(jar)) {
          continue;
        }
        const parsed = parseJarFilename(jar);
        if (!ignoreIds.has(parsed.key)) {
          map.set(parsed.key, parsed);
        }
      }
      continue;
    }

    // Pattern 4: Plain mod list line (only if text doesn't look like a raw Minecraft log with timestamps)
    if (
      !/^\[\d{2}:\d{2}:\d{2}/.test(line) &&
      !/^(at |Caused by:|----|\t)/.test(rawLine) &&
      line.length <= 80 &&
      /^[A-Za-z0-9 _.-]+$/.test(line)
    ) {
      const parsed = parseJarFilename(line);
      if (!ignoreIds.has(parsed.key) && parsed.key.length >= 2) {
        map.set(parsed.key, parsed);
      }
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.displayName.localeCompare(b.displayName)
  );
}

export function diffModLists(
  beforeList: ModEntry[],
  afterList: ModEntry[]
): ModDiffResult {
  const beforeMap = new Map(beforeList.map((m) => [m.key, m]));
  const afterMap = new Map(afterList.map((m) => [m.key, m]));

  const added: ModEntry[] = [];
  const removed: ModEntry[] = [];
  const updated: ModUpdateEntry[] = [];
  let unchangedCount = 0;

  for (const [key, afterMod] of afterMap) {
    const beforeMod = beforeMap.get(key);
    if (!beforeMod) {
      added.push(afterMod);
    } else if (
      beforeMod.version !== afterMod.version ||
      beforeMod.rawName !== afterMod.rawName
    ) {
      updated.push({
        key,
        displayName: afterMod.displayName,
        oldVersion: beforeMod.version,
        newVersion: afterMod.version,
        oldRaw: beforeMod.rawName,
        newRaw: afterMod.rawName,
        risk: afterMod.risk !== "none" ? afterMod.risk : beforeMod.risk,
        riskReason: afterMod.riskReason || beforeMod.riskReason,
      });
    } else {
      unchangedCount++;
    }
  }

  for (const [key, beforeMod] of beforeMap) {
    if (!afterMap.has(key)) {
      removed.push(beforeMod);
    }
  }

  // Sort high-risk render mods to the top so players spot them instantly
  const riskScore = (r: RiskCategory) => (r === "render" ? 2 : r === "engine" ? 1 : 0);
  added.sort((a, b) => riskScore(b.risk) - riskScore(a.risk) || a.displayName.localeCompare(b.displayName));
  updated.sort((a, b) => riskScore(b.risk) - riskScore(a.risk) || a.displayName.localeCompare(b.displayName));
  removed.sort((a, b) => a.displayName.localeCompare(b.displayName));

  const renderRiskCount =
    added.filter((m) => m.risk === "render").length +
    updated.filter((m) => m.risk === "render").length;

  return {
    beforeCount: beforeList.length,
    afterCount: afterList.length,
    added,
    removed,
    updated,
    unchangedCount,
    renderRiskCount,
  };
}

export const DEMO_MOD_DIFF = {
  before: [
    "fabric-api-0.115.0+1.21.4.jar",
    "sodium-fabric-0.6.5+mc1.21.4.jar",
    "lithium-fabric-0.14.6+mc1.21.4.jar",
    "create-fabric-6.0.2+mc1.21.4.jar",
    "flywheel-fabric-1.0.1+mc1.21.4.jar",
    "jei-1.21.4-fabric-19.21.0.jar",
    "waystones-fabric-1.21.4-21.4.1.jar",
    "appleskin-fabric-mc1.21.4-3.0.6.jar",
    "modmenu-13.0.1.jar",
  ].join("\n"),
  after: [
    "fabric-api-0.115.0+1.21.4.jar",
    "sodium-fabric-0.6.13+mc1.21.4.jar",
    "iris-fabric-1.8.8+mc1.21.4.jar",
    "lithium-fabric-0.14.6+mc1.21.4.jar",
    "create-fabric-6.0.4+mc1.21.4.jar",
    "flywheel-fabric-1.0.2+mc1.21.4.jar",
    "simpleclouds-fabric-0.7.2+mc1.21.4.jar",
    "wakes-reforged-1.2.1+mc1.21.4.jar",
    "sable-1.1.0+mc1.21.4.jar",
    "entityculling-fabric-1.7.3-mc1.21.4.jar",
    "jei-1.21.4-fabric-19.21.0.jar",
    "waystones-fabric-1.21.4-21.4.1.jar",
    "modmenu-13.0.1.jar",
  ].join("\n"),
};
