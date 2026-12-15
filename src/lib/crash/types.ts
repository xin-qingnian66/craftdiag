export type LoaderType =
  | "fabric"
  | "neoforge"
  | "forge"
  | "paper"
  | "vanilla"
  | "unknown";

export type ConfidenceLevel = "confirmed" | "high" | "suspected";

export type ErrorCategory =
  | "Java & Environment"
  | "Memory & Performance"
  | "Mod & Dependency"
  | "Server-Side Only"
  | "World & Config"
  | "Graphics & Client";

export type AffiliateTrigger = "ram" | "cpu" | "none";

export interface CrashRule {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: ErrorCategory;
  loaders: LoaderType[] | "all";
  priority: number; // Higher runs first (100 = highest)
  confidence: ConfidenceLevel;
  affiliateTrigger: AffiliateTrigger;
  seoKeywords: string[];
  summary: string;
  whyItHappens: string;
  sampleSnippet: string;
  patterns: RegExp[];
  negativePatterns?: RegExp[];
  extractCulprit?: (log: string, errorSlice: string) => string[];
  fixSteps: string[];
  proTip?: string;
  faq: { q: string; a: string }[];
  relatedSlugs: string[];
}

export interface LogMetadata {
  mcVersion: string | null;
  loader: LoaderType;
  loaderLabel: string;
  javaVersion: string | null;
  osName: string | null;
  allocatedRam: string | null;
  modCount: number | null;
  isServerLog: boolean;
}

export interface MatchedIssue {
  rule: CrashRule;
  matchedLine: string;
  culprits: string[];
  confidence: ConfidenceLevel;
}

export type SilentFindingKind = "render" | "mixin" | "skipped" | "error";

export interface SilentFinding {
  kind: SilentFindingKind;
  lineNumber: number;
  level: "ERROR" | "WARN";
  text: string;
  suspectedMods: string[];
}

export interface SilentDiagnostics {
  totalLinesScanned: number;
  noiseLinesFiltered: number;
  errorCount: number;
  warnCount: number;
  renderWarnings: SilentFinding[];
  mixinWarnings: SilentFinding[];
  skippedItems: SilentFinding[];
  otherErrors: SilentFinding[];
  suspectedVisualMods: string[];
  recommendations: string[];
}

export interface DiagnosisResult {
  metadata: LogMetadata;
  issues: MatchedIssue[];
  primaryIssue: MatchedIssue | null;
  silentDiagnostics: SilentDiagnostics;
  sanitizedExcerpt: string;
  discordHelpCard: string;
  privacyStats: {
    redactedPaths: number;
    redactedIps: number;
  };
  suggestedFlags?: string;
}
