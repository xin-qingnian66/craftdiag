"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "zh" | "zh-TW" | "ja" | "es" | "pt" | "de";

export const SUPPORTED_LANGS: { code: Lang; label: string; short: string }[] = [
  { code: "en", label: "English", short: "EN" },
  { code: "zh", label: "简体中文", short: "简中" },
  { code: "zh-TW", label: "繁體中文", short: "繁中" },
  { code: "ja", label: "日本語", short: "日本語" },
  { code: "es", label: "Español", short: "ES" },
  { code: "pt", label: "Português", short: "PT" },
  { code: "de", label: "Deutsch", short: "DE" },
];

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
});

const STORAGE_KEY = "craftdiag_lang";
const VALID_CODES = new Set<string>(SUPPORTED_LANGS.map((l) => l.code));

function detectBrowserLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  const raw = (navigator.language || "en").toLowerCase();
  if (raw.startsWith("zh-tw") || raw.startsWith("zh-hk") || raw.startsWith("zh-hant")) {
    return "zh-TW";
  }
  if (raw.startsWith("zh")) return "zh";
  if (raw.startsWith("ja")) return "ja";
  if (raw.startsWith("es")) return "es";
  if (raw.startsWith("pt")) return "pt";
  if (raw.startsWith("de")) return "de";
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    let nextLang: Lang = "en";
    try {
      // Allow explicit URL override e.g. ?lang=en for screenshots & Reddit links
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (urlLang && VALID_CODES.has(urlLang)) {
        nextLang = urlLang as Lang;
      } else {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && VALID_CODES.has(saved)) {
          nextLang = saved as Lang;
        } else {
          nextLang = detectBrowserLang();
        }
      }
    } catch {
      // Ignore storage errors
    }

    if (nextLang === "en") return;
    const rafId = window.requestAnimationFrame(() => {
      setLangState(nextLang);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  function setLang(next: Lang) {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
