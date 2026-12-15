"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  size?: "xs" | "sm" | "md";
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied!",
  size = "sm",
  variant = "secondary",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  const sizeClasses = {
    xs: "px-2 py-1 text-xs gap-1",
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
  }[size];

  const variantClasses = copied
    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
    : {
        primary:
          "border-emerald-500/50 bg-emerald-500 text-[#0D1117] font-semibold hover:bg-emerald-400",
        secondary:
          "border-[#30363D] bg-[#161B22] text-[#E6EDF3] hover:border-emerald-500/50 hover:text-emerald-300",
        ghost:
          "border-transparent bg-transparent text-[#8B949E] hover:bg-[#161B22] hover:text-[#E6EDF3]",
      }[variant];

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center rounded-lg border font-mono transition cursor-pointer ${sizeClasses} ${variantClasses} ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 shrink-0" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
