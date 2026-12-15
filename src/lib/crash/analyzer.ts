import { CRASH_RULES } from "./rules";
import { DiagnosisResult, LoaderType, LogMetadata, MatchedIssue } from "./types";
import { generateStartupFlags } from "../ram/calculator";
import { scanSilentLogIssues } from "./silentScanner";

const LOADER_LABELS: Record<LoaderType, string> = {
  fabric: "Fabric",
  neoforge: "NeoForge",
  forge: "Forge",
  paper: "Paper / Purpur / Spigot",
  vanilla: "Vanilla",
  unknown: "Unknown Loader",
};

export function sanitizeLogText(input: string): {
  text: string;
  redactedPaths: number;
  redactedIps: number;
} {
  let redactedPaths = 0;
  let redactedIps = 0;

  // Redact Windows user paths (C:\Users\Name\...)
  let text = input.replace(
    /([A-Za-z]:\\Users\\)([^\\/\r\n]+)/gi,
    (_m, prefix) => {
      redactedPaths++;
      return `${prefix}<USER>`;
    }
  );

  // Redact macOS / Linux home paths (/Users/name or /home/name)
  text = text.replace(/(\/(?:Users|home)\/)([^/\r\n\s:]+)/g, (_m, prefix) => {
    redactedPaths++;
    return `${prefix}<USER>`;
  });

  // Redact IPv4 addresses (excluding common localhost 127.0.0.1 and version-like numbers)
  text = text.replace(
    /\b(?!(?:127\.0\.0\.1|0\.0\.0\.0)\b)(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?::\d{2,5})?\b/g,
    (match) => {
      // Avoid redacting Minecraft/Java version strings like 1.21.4 or 25.0.1.2
      if (/^(1\.|2[0-6]\.)/.test(match) && !match.includes(":")) {
        return match;
      }
      redactedIps++;
      return "<REDACTED_IP>";
    }
  );

  // Redact auth / session tokens if accidentally present
  text = text.replace(
    /(--accessToken\s+)(\S+)/gi,
    "$1<REDACTED_TOKEN>"
  );

  return { text, redactedPaths, redactedIps };
}

export function extractMetadata(rawLog: string): LogMetadata {
  // Detect Loader (ordered from most specific to general)
  let loader: LoaderType = "unknown";
  if (/net\.neoforged|NeoForge/i.test(rawLog)) {
    loader = "neoforge";
  } else if (/net\.fabricmc|Fabric Loader|Fabric Mods:/i.test(rawLog)) {
    loader = "fabric";
  } else if (/io\.papermc|Paperclip|org\.bukkit|Purpur|Spigot/i.test(rawLog)) {
    loader = "paper";
  } else if (/net\.minecraftforge|Forge Mod Loader|FML/i.test(rawLog)) {
    loader = "forge";
  } else if (/Minecraft Crash Report|Starting minecraft server/i.test(rawLog)) {
    loader = "vanilla";
  }

  // Detect Minecraft Version (including 26.4 / 26.x and 1.21.x / 1.20.x)
  let mcVersion: string | null = null;
  const mcPatterns = [
    /Minecraft Version:\s*([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
    /Starting minecraft server version\s*([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
    /Loading Paper\s*([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
    /minecraft\s+([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
    /mc([0-9]+\.[0-9]+(?:\.[0-9]+)?)/i,
  ];
  for (const p of mcPatterns) {
    const m = rawLog.match(p);
    if (m?.[1]) {
      mcVersion = m[1];
      break;
    }
  }

  // Detect Java Version
  let javaVersion: string | null = null;
  const javaPatterns = [
    /Java Version:\s*([0-9._+-]+)/i,
    /on Java\s+([0-9._+-]+)/i,
    /java\.version[=:]\s*([0-9._+-]+)/i,
  ];
  for (const p of javaPatterns) {
    const m = rawLog.match(p);
    if (m?.[1]) {
      javaVersion = m[1];
      break;
    }
  }

  // Detect OS
  const osMatch = rawLog.match(/Operating System:\s*([^\r\n]+)/i);
  const osName = osMatch?.[1]?.trim() || null;

  // Detect Allocated RAM
  let allocatedRam: string | null = null;
  const xmxMatch = rawLog.match(/-Xmx(\d+[GMgm])/);
  const memMatch = rawLog.match(/Memory:.*up to\s+\d+\s+bytes\s+\((\d+)\s*MiB\)/i);
  if (xmxMatch?.[1]) {
    allocatedRam = xmxMatch[1].toUpperCase();
  } else if (memMatch?.[1]) {
    const gb = (parseInt(memMatch[1], 10) / 1024).toFixed(1);
    allocatedRam = `${gb} GB`;
  }

  // Detect Mod Count (supports both Crash Report and Fabric/Forge latest.log)
  let modCount: number | null = null;
  const modCountMatch =
    rawLog.match(/(\d+)\s+mods?\s+loaded/i) ||
    rawLog.match(/Loading\s+(\d+)\s+mods?:/i);
  if (modCountMatch?.[1]) {
    modCount = parseInt(modCountMatch[1], 10);
  }

  const isServerLog =
    /DEDICATED_SERVER|Starting minecraft server|Server Watchdog|server\.properties|Paperclip|Server thread/i.test(
      rawLog
    );

  return {
    mcVersion,
    loader,
    loaderLabel: LOADER_LABELS[loader],
    javaVersion,
    osName,
    allocatedRam,
    modCount,
    isServerLog,
  };
}

/**
 * Slices out the highest-signal error section so benign [WARN] lines
 * earlier in a 5,000-line latest.log don't trigger false positives.
 */
function buildErrorFocusSlice(log: string): string {
  const lines = log.split(/\r?\n/);

  // 1. If it's a standard Crash Report, grab header + stack trace before "-- System Details --"
  const crashIdx = lines.findIndex((l) => /Minecraft Crash Report/i.test(l));
  if (crashIdx !== -1) {
    const sysIdx = lines.findIndex(
      (l, i) => i > crashIdx && /-- System Details --/i.test(l)
    );
    const end = sysIdx !== -1 ? Math.min(sysIdx, crashIdx + 120) : crashIdx + 120;
    return lines.slice(crashIdx, end).join("\n");
  }

  // 2. Otherwise collect all FATAL/ERROR blocks and deepest Caused by sections, plus last 80 lines
  const errorLines: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (
      /(\/FATAL\]|\/ERROR\]|Exception|Error:|Caused by:|Incompatible mod set|FAILED TO BIND|You need to agree to the EULA)/i.test(
        line
      )
    ) {
      const start = Math.max(0, i - 1);
      const end = Math.min(lines.length, i + 8);
      errorLines.push(...lines.slice(start, end));
    }
  }

  const tail = lines.slice(-80).join("\n");
  if (errorLines.length === 0) return tail;
  return `${errorLines.slice(-140).join("\n")}\n---\n${tail}`;
}

function findMatchingLine(slice: string, patterns: RegExp[]): string {
  const lines = slice.split(/\r?\n/);
  // Prefer Caused by: lines first (root cause over wrapper)
  const causedByLines = lines.filter((l) => /Caused by:/i.test(l));
  for (const line of causedByLines) {
    if (patterns.some((p) => p.test(line))) return line.trim();
  }
  for (const line of lines) {
    if (patterns.some((p) => p.test(line))) return line.trim();
  }
  return lines.find((l) => l.trim().length > 0)?.trim() || "";
}

export function analyzeCrashLog(rawInput: string): DiagnosisResult {
  const { text: sanitizedLog, redactedPaths, redactedIps } =
    sanitizeLogText(rawInput);
  const metadata = extractMetadata(sanitizedLog);
  const errorSlice = buildErrorFocusSlice(sanitizedLog);

  // Sort rules by priority descending
  const sortedRules = [...CRASH_RULES].sort((a, b) => b.priority - a.priority);
  const issues: MatchedIssue[] = [];

  for (const rule of sortedRules) {
    // Check loader compatibility (allow "unknown" loader to test all rules)
    if (
      rule.loaders !== "all" &&
      metadata.loader !== "unknown" &&
      !rule.loaders.includes(metadata.loader)
    ) {
      continue;
    }

    // Check negative patterns first
    if (
      rule.negativePatterns &&
      rule.negativePatterns.some((np) => np.test(errorSlice))
    ) {
      continue;
    }

    // Match against focused error slice (avoids noisy startup WARNs)
    const matched = rule.patterns.some((p) => p.test(errorSlice));
    if (!matched) continue;

    const matchedLine = findMatchingLine(errorSlice, rule.patterns);
    const culprits = rule.extractCulprit
      ? rule.extractCulprit(sanitizedLog, errorSlice)
      : [];

    issues.push({
      rule,
      matchedLine,
      culprits,
      confidence: rule.confidence,
    });
  }

  const primaryIssue = issues[0] || null;
  const silentDiagnostics = scanSilentLogIssues(sanitizedLog);

  // Build concise sanitized excerpt for preview & Discord help card
  const excerptLines = errorSlice
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.length > 0)
    .slice(0, 12);
  const sanitizedExcerpt = excerptLines.join("\n");

  const discordHelpCard = buildDiscordCard(
    metadata,
    primaryIssue,
    sanitizedExcerpt,
    silentDiagnostics
  );

  // If RAM OOM detected, auto-generate ready-to-copy startup flags
  let suggestedFlags: string | undefined;
  if (primaryIssue?.rule.affiliateTrigger === "ram") {
    const currentGb = metadata.allocatedRam
      ? Math.ceil(parseFloat(metadata.allocatedRam))
      : 4;
    const targetGb = Math.min(24, Math.max(6, currentGb + 2));
    const isJava25 =
      metadata.mcVersion?.startsWith("26.") ||
      metadata.javaVersion?.startsWith("25");
    suggestedFlags = generateStartupFlags({
      allocatedRamGb: targetGb,
      gcType: targetGb >= 16 ? "zgc" : "aikar",
      javaVersion: isJava25 ? 25 : 21,
      includeContainerOverhead: true,
    }).command;
  }

  return {
    metadata,
    issues,
    primaryIssue,
    silentDiagnostics,
    sanitizedExcerpt,
    discordHelpCard,
    privacyStats: {
      redactedPaths,
      redactedIps,
    },
    suggestedFlags,
  };
}

function buildDiscordCard(
  meta: LogMetadata,
  primary: MatchedIssue | null,
  excerpt: string,
  silent: DiagnosisResult["silentDiagnostics"]
): string {
  const silentCount =
    silent.renderWarnings.length +
    silent.mixinWarnings.length +
    silent.skippedItems.length;

  const detectedSummary = primary
    ? `${primary.rule.shortTitle} (${primary.confidence.toUpperCase()})`
    : silentCount > 0
    ? `No Crash Report — ${silent.renderWarnings.length} Render, ${silent.mixinWarnings.length} Mixin, ${silent.skippedItems.length} Skipped Warnings`
    : "Unlisted / Custom Issue";

  const coreBlock =
    !primary && silentCount > 0
      ? [
          ...silent.renderWarnings,
          ...silent.mixinWarnings,
          ...silent.skippedItems,
        ]
          .slice(0, 6)
          .map((f) => `[L${f.lineNumber}] ${f.text}`)
          .join("\n")
      : excerpt.split("\n").slice(0, 6).join("\n");

  const lines = [
    "**Minecraft Diagnostic Summary** *(sanitized locally via CraftDiag)*",
    `• **Minecraft:** ${meta.mcVersion || "Unknown"} (${meta.isServerLog ? "Server" : "Client"})`,
    `• **Loader:** ${meta.loaderLabel}`,
    `• **Java:** ${meta.javaVersion || "Unknown"}`,
    meta.allocatedRam ? `• **RAM:** ${meta.allocatedRam}` : null,
    meta.modCount ? `• **Mods Loaded:** ${meta.modCount}` : null,
    `• **Detected:** ${detectedSummary}`,
    primary && primary.culprits.length > 0
      ? `• **Suspected Culprit(s):** \`${primary.culprits.join("`, `")}\``
      : !primary && silent.suspectedVisualMods.length > 0
      ? `• **Flagged Visual/Render Mods:** \`${silent.suspectedVisualMods.join("`, `")}\``
      : null,
    "",
    "**Key Log Lines:**",
    "```text",
    coreBlock,
    "```",
  ].filter((x) => x !== null);

  return lines.join("\n");
}
