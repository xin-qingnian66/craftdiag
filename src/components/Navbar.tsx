"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, Cpu, BookOpen, Globe, Package, GitCompare } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Lang, SUPPORTED_LANGS, useLang } from "./LanguageProvider";
import { getUiBundle } from "@/lib/i18n/ui";

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang } = useLang();
  const t = getUiBundle(lang);

  const navItems = [
    { href: "/crash-analyzer", label: t.nav.analyzer, icon: Terminal },
    { href: "/mod-diff", label: t.nav.modDiff, icon: GitCompare },
    { href: "/mod-finder", label: t.nav.modFinder, icon: Package },
    { href: "/ram-calculator", label: t.nav.calculator, icon: Cpu },
    { href: "/errors", label: t.nav.guides, icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#30363D] bg-[#0D1117]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Terminal className="h-4 w-4 text-emerald-400" />
          <span className="font-mono text-sm font-bold text-[#E6EDF3]">
            {SITE_CONFIG.name}
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? "bg-[#161B22] text-emerald-400"
                    : "text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}

          {/* Compact 7-language selector */}
          <div className="relative ml-1 flex items-center">
            <Globe className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-emerald-400" />
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="appearance-none rounded-md border border-[#30363D] bg-[#161B22] pl-6 pr-2 py-1 font-mono text-xs text-[#E6EDF3] hover:border-emerald-500/50 focus:border-emerald-500 focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGS.map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                  className="bg-[#161B22] text-[#E6EDF3]"
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </nav>
      </div>
    </header>
  );
}
