import type { Lang } from "@/components/LanguageProvider";
import type { CrashRule } from "@/lib/crash/types";
import { RULE_ZH } from "./translations";

// Concise Traditional Chinese overrides for top UI terms + automatic clean fallback
const RULE_SHORT_I18N: Partial<Record<Lang, Record<string, string>>> = {
  "zh-TW": {
    "java-25-required": "需要升級 Java 25 (MC 26.4)",
    "java-21-or-17-mismatch": "Java 版本不匹配",
    "oom-java-heap-space": "記憶體溢出 (Heap Space)",
    "oom-gc-overhead": "垃圾回收逾時 (GC Overhead)",
    "oom-metaspace": "元空間/直接記憶體溢出",
    "invalid-dist-dedicated-server": "客戶端模組誤裝伺服器",
    "client-class-not-found-server": "伺服器缺客戶端渲染類",
    "fabric-incompatible-mod-set": "Fabric 模組不相容/缺前置",
    "forge-neoforge-missing-dependency": "Forge/NeoForge 缺前置依賴",
    "duplicate-mods": "重複安裝了同一個模組",
    "mixin-apply-failed": "Mixin 底層注入衝突",
    "server-watchdog-timeout": "Watchdog 卡死逾時 (CPU)",
  },
  ja: {
    "java-25-required": "Java 25 が必要 (MC 26.4)",
    "java-21-or-17-mismatch": "Java バージョン不一致",
    "oom-java-heap-space": "メモリ不足 (Heap Space)",
    "oom-gc-overhead": "GC オーバーヘッド超過",
    "oom-metaspace": "Metaspace メモリ不足",
    "invalid-dist-dedicated-server": "クライアント専用Mod混入",
  },
  es: {
    "java-25-required": "Requiere Java 25 (MC 26.4)",
    "java-21-or-17-mismatch": "Versión de Java incorrecta",
    "oom-java-heap-space": "Sin memoria (Heap Space)",
    "oom-gc-overhead": "Límite de GC excedido",
    "oom-metaspace": "Sin memoria Metaspace",
    "invalid-dist-dedicated-server": "Mod de cliente en servidor",
  },
  pt: {
    "java-25-required": "Requer Java 25 (MC 26.4)",
    "java-21-or-17-mismatch": "Versão do Java incompatível",
    "oom-java-heap-space": "Sem memória (Heap Space)",
    "oom-gc-overhead": "Limite de GC excedido",
    "oom-metaspace": "Sem memória Metaspace",
    "invalid-dist-dedicated-server": "Mod de cliente no servidor",
  },
  de: {
    "java-25-required": "Java 25 erforderlich (MC 26.4)",
    "java-21-or-17-mismatch": "Falsche Java-Version",
    "oom-java-heap-space": "Kein RAM mehr (Heap Space)",
    "oom-gc-overhead": "GC-Limit überschritten",
    "oom-metaspace": "Metaspace voll",
    "invalid-dist-dedicated-server": "Client-Mod auf Server",
  },
};

export function getLocalizedRule(rule: CrashRule, lang: Lang) {
  if (lang === "zh" || lang === "zh-TW") {
    const zh = RULE_ZH[rule.id];
    const shortTitle =
      (lang === "zh-TW" && RULE_SHORT_I18N["zh-TW"]?.[rule.id]) ||
      zh?.shortTitle ||
      rule.shortTitle;
    return {
      title: zh?.title || rule.title,
      shortTitle,
      summary: zh?.summary || rule.summary,
      fixSteps: zh?.fixSteps || rule.fixSteps,
    };
  }

  return {
    title: rule.title,
    shortTitle: RULE_SHORT_I18N[lang]?.[rule.id] || rule.shortTitle,
    summary: rule.summary,
    fixSteps: rule.fixSteps,
  };
}
