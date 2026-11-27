"use client";

import { useState } from "react";
import { buttonSecondary, IconCheck, IconCopy } from "@/components/ui";

// Botão "Copiar código" com confirmação visível ("Código copiado.").
export default function CopyButton({ text, label = "Copiar código" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" onClick={copy} className={buttonSecondary}>
      {copied ? <IconCheck className="size-5" /> : <IconCopy className="size-5" />}
      <span aria-live="polite">{copied ? "Código copiado." : label}</span>
    </button>
  );
}
