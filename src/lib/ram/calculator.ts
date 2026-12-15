export type ServerCore =
  | "vanilla"
  | "paper"
  | "fabric"
  | "neoforge"
  | "heavy-modpack";

export type McVersionOption = "26.4" | "1.21.4" | "1.20.1" | "1.19.4" | "1.16.5";

export type GcEngine = "aikar" | "zgc";

export interface RamCalculatorInput {
  mcVersion: McVersionOption;
  serverCore: ServerCore;
  players: number;
  modsOrPlugins: number;
  highViewDistance: boolean; // 12+ chunks vs standard 8-10
  preGeneratedWorld: boolean; // true = pre-generated (lower spikes), false = live exploration
  heavyRedstone: boolean;
}

export interface RamBreakdownItem {
  label: string;
  mb: number;
  colorClass: string;
  note: string;
}

export interface RamRecommendation {
  minRamGb: number;
  recommendedRamGb: number;
  rawTotalMb: number;
  breakdown: RamBreakdownItem[];
  recommendedGc: GcEngine;
  recommendedJava: number;
  warnings: string[];
  tips: string[];
}

const PLAN_TIERS_GB = [2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32];

function snapToTier(gb: number): number {
  for (const tier of PLAN_TIERS_GB) {
    if (gb <= tier) return tier;
  }
  return 32;
}

export const SERVER_CORE_META: Record<
  ServerCore,
  { label: string; subtitle: string; baseMb: number; perAddonMb: number; addonUnit: string }
> = {
  vanilla: {
    label: "Vanilla",
    subtitle: "Official Mojang JAR",
    baseMb: 1536,
    perAddonMb: 0,
    addonUnit: "Datapacks",
  },
  paper: {
    label: "Paper / Purpur",
    subtitle: "Optimized Plugin Server",
    baseMb: 2048,
    perAddonMb: 18,
    addonUnit: "Plugins",
  },
  fabric: {
    label: "Fabric",
    subtitle: "Lightweight Modded",
    baseMb: 2560,
    perAddonMb: 28,
    addonUnit: "Mods",
  },
  neoforge: {
    label: "NeoForge / Forge",
    subtitle: "Content Modded",
    baseMb: 3072,
    perAddonMb: 40,
    addonUnit: "Mods",
  },
  "heavy-modpack": {
    label: "Heavy Modpack",
    subtitle: "ATM / Kitchen-Sink (200+)",
    baseMb: 4608,
    perAddonMb: 42,
    addonUnit: "Mods",
  },
};

export function getRequiredJavaForVersion(mcVersion: McVersionOption): number {
  if (mcVersion === "26.4") return 25;
  if (mcVersion === "1.21.4") return 21;
  return 17;
}

export function calculateServerRam(input: RamCalculatorInput): RamRecommendation {
  const core = SERVER_CORE_META[input.serverCore];
  const breakdown: RamBreakdownItem[] = [];

  // 1. Base server + MC version overhead (newer versions like 26.4 / 1.21 use slightly more baseline)
  const versionOverheadMb =
    input.mcVersion === "26.4" ? 512 : input.mcVersion === "1.21.4" ? 384 : 0;
  const baseMb = core.baseMb + versionOverheadMb;
  breakdown.push({
    label: `${core.label} + MC ${input.mcVersion} Base`,
    mb: baseMb,
    colorClass: "bg-emerald-500",
    note: "Core server engine, spawn chunks, and JVM baseline",
  });

  // 2. Concurrent players × view distance quadratic chunk scaling
  const perPlayerMb = input.highViewDistance ? 260 : 135;
  const playersMb = Math.max(1, input.players) * perPlayerMb;
  breakdown.push({
    label: `${input.players} Concurrent Players`,
    mb: playersMb,
    colorClass: "bg-sky-500",
    note: input.highViewDistance
      ? "High view distance (12+ chunks) roughly doubles per-player chunk memory"
      : "Standard view distance (8–10 chunks)",
  });

  // 3. Mods / Plugins load (with diminishing/marginal curve for large packs)
  let addonsMb = 0;
  if (input.serverCore !== "vanilla" && input.modsOrPlugins > 0) {
    addonsMb = input.modsOrPlugins * core.perAddonMb;
    if (input.modsOrPlugins > 150 && input.serverCore !== "paper") {
      addonsMb += Math.round((input.modsOrPlugins - 150) * 12);
    }
    breakdown.push({
      label: `${input.modsOrPlugins} ${core.addonUnit}`,
      mb: addonsMb,
      colorClass: "bg-violet-500",
      note:
        input.serverCore === "paper"
          ? "Plugins are lightweight (~18 MB avg)"
          : "Includes classloading, recipes, worldgen, and registries",
    });
  }

  // 4. World exploration / Redstone / Container overhead
  let extraMb = 0;
  if (!input.preGeneratedWorld) {
    extraMb += 1024;
  }
  if (input.heavyRedstone) {
    extraMb += 768;
  }
  // Always add realistic JVM / OS safety buffer
  const bufferMb = 1024;
  const overheadTotal = extraMb + bufferMb;
  breakdown.push({
    label: "Worldgen Spikes & OS Buffer",
    mb: overheadTotal,
    colorClass: "bg-amber-500",
    note: input.preGeneratedWorld
      ? "Pre-generated world keeps chunk-gen spikes low (+1 GB JVM buffer)"
      : "Unexplored worldgen spikes (+1 GB) + OS/container safety headroom (+1 GB)",
  });

  const rawTotalMb = baseMb + playersMb + addonsMb + overheadTotal;
  const rawGb = rawTotalMb / 1024;

  const minRamGb = snapToTier(Math.max(2, rawGb * 0.78));
  const recommendedRamGb = snapToTier(Math.max(minRamGb, rawGb));

  const recommendedJava = getRequiredJavaForVersion(input.mcVersion);
  const recommendedGc: GcEngine =
    recommendedRamGb >= 16 && recommendedJava >= 21 ? "zgc" : "aikar";

  const warnings: string[] = [];
  const tips: string[] = [];

  if (recommendedRamGb >= 16) {
    warnings.push(
      "More RAM is NOT always faster: over 12 GB, standard G1GC can cause noticeable pause spikes. Switch to Generational ZGC (Java 21/25) below."
    );
  } else {
    tips.push(
      "Avoid over-allocating RAM just because you have extra — oversized heaps make Java garbage collection work harder."
    );
  }

  if (input.heavyRedstone) {
    warnings.push(
      "Heavy redstone & technical farms are primarily CPU single-thread bound. Extra RAM prevents crashes, but high clock-speed CPU cores prevent TPS lag."
    );
  }

  if (!input.preGeneratedWorld) {
    tips.push(
      "Install Chunky and pre-generate a 5,000-block radius before launch to slash exploration lag spikes by up to 50%."
    );
  }

  if (input.mcVersion === "26.4") {
    tips.push(
      "Minecraft 26.4 (Deep Freeze) strictly requires Java 25. Double-check your host panel's Docker image is set to Java 25."
    );
  }

  return {
    minRamGb,
    recommendedRamGb,
    rawTotalMb,
    breakdown,
    recommendedGc,
    recommendedJava,
    warnings,
    tips,
  };
}

export interface StartupFlagsInput {
  allocatedRamGb: number;
  gcType: GcEngine;
  javaVersion: number;
  jarName?: string;
  includeContainerOverhead: boolean;
}

export function generateStartupFlags(input: StartupFlagsInput): {
  xmxMb: number;
  command: string;
  explanation: string;
} {
  const jar = input.jarName || "server.jar";
  // Real admincraft best practice: leave 1–1.5GB headroom on container hosts (Docker / Pterodactyl)
  const overheadMb = input.includeContainerOverhead
    ? input.allocatedRamGb >= 12
      ? 1536
      : 1024
    : 0;
  const xmxMb = Math.max(1024, input.allocatedRamGb * 1024 - overheadMb);
  const memArg = `-Xms${xmxMb}M -Xmx${xmxMb}M`;

  if (input.gcType === "zgc") {
    // Java 25 enables Generational ZGC by default; Java 21 needs -XX:+ZGenerational
    const zgcGenFlag = input.javaVersion <= 22 ? " -XX:+ZGenerational" : "";
    const command = `java ${memArg} -XX:+UseZGC${zgcGenFlag} -XX:+AlwaysPreTouch -XX:+DisableExplicitGC -jar ${jar} --nogui`;
    return {
      xmxMb,
      command,
      explanation:
        input.javaVersion >= 25
          ? "Generational ZGC (native default in Java 25) keeps GC pauses under 1 ms on large 16GB+ modded heaps."
          : "Generational ZGC on Java 21 keeps GC pauses sub-millisecond for large 16GB+ servers.",
    };
  }

  // Standard Aikar's Flags (G1GC) — automatically tuned for <12GB vs >=12GB
  const isLargeHeap = input.allocatedRamGb >= 12;
  const g1NewSize = isLargeHeap ? 40 : 30;
  const g1MaxNewSize = isLargeHeap ? 50 : 40;
  const g1HeapRegion = isLargeHeap ? "16M" : "8M";
  const g1Reserve = isLargeHeap ? 15 : 20;
  const ihoc = isLargeHeap ? 20 : 15;

  const command = [
    `java ${memArg}`,
    `-XX:+UseG1GC`,
    `-XX:+ParallelRefProcEnabled`,
    `-XX:MaxGCPauseMillis=200`,
    `-XX:+UnlockExperimentalVMOptions`,
    `-XX:+DisableExplicitGC`,
    `-XX:+AlwaysPreTouch`,
    `-XX:G1NewSizePercent=${g1NewSize}`,
    `-XX:G1MaxNewSizePercent=${g1MaxNewSize}`,
    `-XX:G1HeapRegionSize=${g1HeapRegion}`,
    `-XX:G1ReservePercent=${g1Reserve}`,
    `-XX:G1HeapWastePercent=5`,
    `-XX:G1MixedGCCountTarget=4`,
    `-XX:InitiatingHeapOccupancyPercent=${ihoc}`,
    `-XX:G1MixedGCLiveThresholdPercent=90`,
    `-XX:G1RSetUpdatingPauseTimePercent=5`,
    `-XX:SurvivorRatio=32`,
    `-XX:+PerfDisableSharedMem`,
    `-XX:MaxTenuringThreshold=1`,
    `-jar ${jar} --nogui`,
  ].join(" ");

  return {
    xmxMb,
    command,
    explanation: isLargeHeap
      ? "Aikar's Flags (12GB+ high-heap tuning) optimized for stable tick times on G1GC."
      : "Aikar's Flags (standard G1GC tuning) — the battle-tested gold standard for servers under 12 GB.",
  };
}
