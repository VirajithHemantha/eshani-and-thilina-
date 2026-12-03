import React, { useEffect, useMemo, useRef, useState } from "react";
import { INVITATION } from "./config";
import { PREFIXES, type Prefix, buildDisplayName, buildInvitationLink } from "./guest";

interface Generated {
  displayName: string;
  link: string;
  message: string;
}

function buildMessage(displayName: string, link: string): string {
  const { groom, bride } = INVITATION.couple;
  return [
    `Dear ${displayName} ❤️`,
    "",
    "With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.",
    "",
    "Please view our wedding invitation and all the event details through the link below 🌐:",
    "",
    link,
    "",
    "Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.",
    "",
    "With love,",
    `❤️ ${groom} & ${bride}`,
  ].join("\n");
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy method
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>("Mr.");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const currentDisplayName = useMemo(() => buildDisplayName(prefix, guestName), [prefix, guestName]);
  const isStale = generated !== null && generated.displayName !== currentDisplayName;
  const canCopy = generated !== null && !isStale;

  const showToast = (text: string, ok = true) => {
    setToast({ text, ok });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDisplayName) return;

    const link = buildInvitationLink(window.location.origin, currentDisplayName);
    setGenerated({
      displayName: currentDisplayName,
      link,
      message: buildMessage(currentDisplayName, link),
    });
  };

  const handleCopy = async (kind: "link" | "message") => {
    if (!generated || !canCopy) return;
    const ok = await copyText(kind === "link" ? generated.link : generated.message);
    if (ok) {
      showToast(kind === "link" ? "Link copied!" : "Message copied!");
    } else {
      showToast("Copy failed. Please copy manually.", false);
    }
  };

  const inputClass =
    "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all";

  const secondaryButton =
    "flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-colors enabled:hover:border-slate-300 enabled:hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className="min-h-screen bg-slate-50 py-10 md:py-14 px-4 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        <header className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-800">Invitation Link Generator</h1>
          <p className="text-sm text-slate-500">
            {INVITATION.couple.groom} &amp; {INVITATION.couple.bride}
          </p>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="prefix" className="text-sm font-semibold text-slate-600">
                  Select Prefix
                </label>
                <select
                  id="prefix"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value as Prefix)}
                  className={inputClass}
                >
                  {PREFIXES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <label htmlFor="guestName" className="text-sm font-semibold text-slate-600">
                  Guest Name
                </label>
                <input
                  id="guestName"
                  type="text"
                  placeholder="e.g. Sanjaya"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className={`${inputClass} placeholder:text-slate-400`}
                  autoComplete="off"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!currentDisplayName}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-colors shadow-sm active:scale-[0.99]"
            >
              Generate Link
            </button>

            <div className="flex flex-col sm:flex-row gap-3">
              <button type="button" disabled={!canCopy} onClick={() => handleCopy("link")} className={secondaryButton}>
                Copy Link Only
              </button>
              <button type="button" disabled={!canCopy} onClick={() => handleCopy("message")} className={secondaryButton}>
                Copy Full Message
              </button>
            </div>
          </form>
        </div>

        {generated && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-5">
            {isStale && (
              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                Prefix or name changed. Click <strong>Generate Link</strong> again before copying.
              </p>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Greeting</p>
              <p className="text-lg font-semibold text-slate-800">Dear {generated.displayName} ❤️</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Generated Link</p>
              <a
                href={generated.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block break-all text-emerald-700 hover:underline bg-emerald-50/60 border border-emerald-100 rounded-xl px-4 py-3 text-sm"
              >
                {generated.link}
              </a>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Message Preview</p>
              <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-4 py-4">
                {generated.message}
              </pre>
            </div>
          </div>
        )}
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full text-sm font-semibold shadow-lg transition-all duration-300 ${
          toast ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"
        } ${toast && !toast.ok ? "bg-red-600 text-white" : "bg-slate-900 text-white"}`}
      >
        {toast?.text}
      </div>
    </div>
  );
}
