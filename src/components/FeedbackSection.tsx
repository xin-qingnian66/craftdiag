"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, Loader2, MessageSquare, Send } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { Lang, useLang } from "./LanguageProvider";

type FeedbackType = "crash" | "feature" | "bug";

const FEEDBACK_I18N: Record<
  Lang,
  {
    barTitle: string;
    barBtn: string;
    types: Record<FeedbackType, string>;
    placeholder: string;
    contactPlaceholder: string;
    submit: string;
    sending: string;
    thanks: string;
    mailtoOpened: string;
    error: string;
  }
> = {
  en: {
    barTitle: "Found an unlisted crash or have a suggestion?",
    barBtn: "Send Feedback",
    types: { crash: "Missing Crash Rule", feature: "Feature Idea", bug: "Bug Report" },
    placeholder: "Paste the missing error lines or describe your suggestion...",
    contactPlaceholder: "Optional: Discord or Email (if you want a reply)",
    submit: "Submit",
    sending: "Sending...",
    thanks: "Thanks! Your feedback was sent.",
    mailtoOpened: "Opened your email client with the feedback pre-filled.",
    error: "Failed to send. Please try again.",
  },
  zh: {
    barTitle: "遇到未识别的报错，或有功能建议？",
    barBtn: "提交反馈",
    types: { crash: "补充新报错规则", feature: "功能建议", bug: "反馈 Bug" },
    placeholder: "贴入没识别出来的报错片段，或写下你的建议...",
    contactPlaceholder: "选填：邮箱或 QQ/Discord（方便回复你）",
    submit: "提交反馈",
    sending: "提交中...",
    thanks: "已收到，感谢你的反馈！",
    mailtoOpened: "已为你唤起邮件客户端并自动填好反馈内容。",
    error: "发送失败，请稍后重试。",
  },
  "zh-TW": {
    barTitle: "遇到未辨識的報錯，或有功能建議？",
    barBtn: "提交回饋",
    types: { crash: "補充報錯規則", feature: "功能建議", bug: "回報 Bug" },
    placeholder: "貼上未辨識的報錯片段，或寫下你的建議...",
    contactPlaceholder: "選填：Email 或 Discord（方便回覆）",
    submit: "送出回饋",
    sending: "送出中...",
    thanks: "已收到，感謝你的回饋！",
    mailtoOpened: "已開啟郵件程式並自動填好回饋內容。",
    error: "送出失敗，請稍後再試。",
  },
  ja: {
    barTitle: "未対応のクラッシュや機能リクエストがありますか？",
    barBtn: "フィードバック",
    types: { crash: "未対応エラー報告", feature: "機能要望", bug: "バグ報告" },
    placeholder: "未検出のエラー行やご意見を入力してください...",
    contactPlaceholder: "任意: Discord またはメール（返信希望の場合）",
    submit: "送信",
    sending: "送信中...",
    thanks: "送信しました。ありがとうございます！",
    mailtoOpened: "メールアプリを開きました。",
    error: "送信に失敗しました。",
  },
  es: {
    barTitle: "¿Encontraste un error no listado o tienes una sugerencia?",
    barBtn: "Enviar opinión",
    types: { crash: "Error faltante", feature: "Sugerencia", bug: "Reportar Bug" },
    placeholder: "Pega las líneas del error o escribe tu sugerencia...",
    contactPlaceholder: "Opcional: Discord o Email",
    submit: "Enviar",
    sending: "Enviando...",
    thanks: "¡Gracias! Recibimos tu mensaje.",
    mailtoOpened: "Se abrió tu correo con el mensaje listo.",
    error: "Error al enviar. Inténtalo de nuevo.",
  },
  pt: {
    barTitle: "Encontrou um crash não listado ou tem uma sugestão?",
    barBtn: "Enviar Feedback",
    types: { crash: "Erro faltando", feature: "Sugestão", bug: "Reportar Bug" },
    placeholder: "Cole as linhas do erro ou escreva sua sugestão...",
    contactPlaceholder: "Opcional: Discord ou Email",
    submit: "Enviar",
    sending: "Enviando...",
    thanks: "Obrigado! Feedback enviado.",
    mailtoOpened: "Seu app de email foi aberto com o texto preenchido.",
    error: "Falha ao enviar. Tente novamente.",
  },
  de: {
    barTitle: "Unbekannter Crash oder Verbesserungsvorschlag?",
    barBtn: "Feedback",
    types: { crash: "Fehlende Regel", feature: "Idee", bug: "Bug melden" },
    placeholder: "Fehlerzeilen einfügen oder Vorschlag beschreiben...",
    contactPlaceholder: "Optional: Discord oder E-Mail",
    submit: "Absenden",
    sending: "Sende...",
    thanks: "Danke! Dein Feedback wurde gesendet.",
    mailtoOpened: "E-Mail-Programm mit vorausgefülltem Text geöffnet.",
    error: "Senden fehlgeschlagen.",
  },
};

export function FeedbackSection() {
  const { lang } = useLang();
  const t = FEEDBACK_I18N[lang] || FEEDBACK_I18N.en;

  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("crash");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;

    // If Web3Forms key is configured, submit silently in-browser (no login, lands in inbox)
    if (SITE_CONFIG.web3formsKey) {
      setStatus("sending");
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: SITE_CONFIG.web3formsKey,
            subject: `[CraftDiag ${type.toUpperCase()}] User Feedback`,
            from_name: contact.trim() || "CraftDiag Visitor",
            message: `Type: ${type}\nLang: ${lang}\nContact: ${contact.trim() || "N/A"}\n\n${message.trim()}`,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setStatus("sent");
          setMessage("");
          setContact("");
        } else {
          setStatus("error");
        }
      } catch {
        setStatus("error");
      }
      return;
    }

    // Fallback 1: pre-filled mailto if email env var is configured
    const subject = encodeURIComponent(`[CraftDiag ${type.toUpperCase()}] Feedback`);
    const body = encodeURIComponent(
      `Type: ${type}\nContact: ${contact.trim() || "N/A"}\n\n${message.trim()}`
    );
    if (SITE_CONFIG.feedbackEmail) {
      window.location.href = `mailto:${SITE_CONFIG.feedbackEmail}?subject=${subject}&body=${body}`;
      setStatus("mailto");
      return;
    }

    // Fallback 2: open pre-filled GitHub Issue (zero personal email exposed)
    window.open(
      `${SITE_CONFIG.githubRepoUrl}/issues/new?title=${subject}&body=${body}`,
      "_blank",
      "noopener,noreferrer"
    );
    setStatus("sent");
  }

  return (
    <section className="rounded-xl border border-[#30363D] bg-[#161B22] overflow-hidden">
      {/* Compact single-row trigger bar (keeps homepage clean & uncluttered) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#1C222B]/60 transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#E6EDF3]">
          <MessageSquare className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{t.barTitle}</span>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#30363D] bg-[#0D1117] px-2.5 py-1 font-mono text-xs text-emerald-300">
          <span>{t.barBtn}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {/* Expandable Compact Form */}
      {open && (
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#30363D] p-4 space-y-3 bg-[#0D1117]/40"
        >
          <div className="flex flex-wrap gap-1.5">
            {(["crash", "feature", "bug"] as FeedbackType[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setType(k)}
                className={`rounded-md border px-2.5 py-1 text-xs transition cursor-pointer ${
                  type === k
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                    : "border-[#30363D] bg-[#0D1117] text-[#8B949E] hover:text-[#E6EDF3]"
                }`}
              >
                {t.types[k]}
              </button>
            ))}
          </div>

          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (status !== "idle") setStatus("idle");
            }}
            placeholder={t.placeholder}
            className="w-full resize-y rounded-lg border border-[#30363D] bg-[#0D1117] p-2.5 font-mono text-xs text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-emerald-500 focus:outline-none"
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t.contactPlaceholder}
              className="flex-1 rounded-lg border border-[#30363D] bg-[#0D1117] px-3 py-2 text-xs text-[#E6EDF3] placeholder:text-[#8B949E]/60 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "sending" || !message.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#0D1117] hover:bg-emerald-400 transition cursor-pointer disabled:opacity-50"
            >
              {status === "sending" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{t.sending}</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>{t.submit}</span>
                </>
              )}
            </button>
          </div>

          {status === "sent" && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t.thanks}</span>
            </div>
          )}
          {status === "mailto" && (
            <div className="text-xs text-emerald-300">{t.mailtoOpened}</div>
          )}
          {status === "error" && (
            <div className="text-xs text-[#FF7B72]">{t.error}</div>
          )}
        </form>
      )}
    </section>
  );
}
