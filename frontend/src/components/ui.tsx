// Peças básicas do sistema de design Elo (ver DESIGN.md / S2-Componentes).
// Regras: borda 1.5px tinta, raio 3px, alvos de toque >= 44px,
// estado nunca só por cor (sempre com ícone ou texto).

// ---------- Botões ----------
const buttonBase =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-[3px] px-6 py-3 font-serif text-lg font-medium transition-colors no-underline disabled:cursor-not-allowed";

export const buttonPrimary = `${buttonBase} bg-tinta text-papel hover:bg-tinta-suave hover:text-papel disabled:bg-desabilitado disabled:text-tinta-suave`;

export const buttonSecondary = `${buttonBase} border-[1.5px] border-tinta bg-transparent text-tinta hover:bg-recibo hover:text-tinta disabled:opacity-50`;

export const linkMono = "inline-flex min-h-11 items-center font-mono text-sm underline underline-offset-4";

// ---------- Textos ----------
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`font-mono text-xs tracking-[0.14em] text-apagada uppercase sm:text-[13px] ${className}`}>
      {children}
    </p>
  );
}

// Título grande com a palavra final em itálico vermelho, como no design.
export function DisplayTitle({
  children,
  accent,
  as: Tag = "h1",
  className = "",
}: {
  children?: React.ReactNode;
  accent?: React.ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <Tag className={`text-5xl leading-[0.98] font-medium tracking-[-0.03em] text-balance sm:text-6xl ${className}`}>
      {children} {accent && <em className="font-medium text-carimbo">{accent}</em>}
    </Tag>
  );
}

export function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-tinta pb-3">
      <h2 className="text-2xl font-medium sm:text-[26px]">{children}</h2>
      {aside && <span className="font-mono text-xs text-apagada">{aside}</span>}
    </div>
  );
}

// ---------- Campos ----------
export const fieldLabel = "font-mono text-xs tracking-[0.12em] text-apagada uppercase";

export const fieldInput =
  "h-13 w-full rounded-none border-0 border-b-2 border-tinta bg-transparent px-1 font-mono text-lg text-tinta placeholder:text-apagada/70 focus:border-b-[3px] focus:border-carimbo focus:bg-recibo focus:px-2 focus:outline-none disabled:opacity-50";

// ---------- Ícones (traço 1.75, como no design) ----------
type IconProps = { className?: string; label?: string };

function Svg({ children, className = "size-6", label }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {children}
    </svg>
  );
}

export const IconCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 12l5 5L20 6" />
  </Svg>
);
export const IconX = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 5l14 14M19 5L5 19" />
  </Svg>
);
export const IconWarn = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 4l9 16H3z" />
    <path d="M12 10v4M12 17v.5" />
  </Svg>
);
export const IconError = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M9 9l6 6M15 9l-6 6" />
  </Svg>
);
export const IconEye = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>
);
export const IconCopy = (p: IconProps) => (
  <Svg {...p}>
    <rect x="9" y="9" width="11" height="11" rx="1" />
    <path d="M5 15V5a1 1 0 0 1 1-1h10" />
  </Svg>
);
export const IconClock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 7v5l3 2" />
  </Svg>
);
export const IconChain = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1" />
  </Svg>
);

// Logo do Elo: dois anéis concêntricos.
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="15" fill="none" stroke="#B03A22" strokeWidth="2.5" />
      <circle cx="17" cy="17" r="8" fill="none" stroke="#B03A22" strokeWidth="2.5" />
    </svg>
  );
}

// ---------- Avisos ----------
type Tone = "info" | "warn" | "error" | "success";

const noticeStyles: Record<Tone, { border: string; title: string; Icon: (p: IconProps) => React.ReactElement }> = {
  info: { border: "border-tinta", title: "text-tinta", Icon: IconEye },
  warn: { border: "border-atencao", title: "text-atencao", Icon: IconWarn },
  error: { border: "border-erro", title: "text-erro", Icon: IconError },
  success: { border: "border-sucesso", title: "text-sucesso", Icon: IconCheck },
};

export function Notice({
  tone = "info",
  title,
  children,
  role,
}: {
  tone?: Tone;
  title: React.ReactNode;
  children?: React.ReactNode;
  role?: "alert" | "status";
}) {
  const { border, title: titleColor, Icon } = noticeStyles[tone];
  return (
    <div role={role} className={`flex items-start gap-3.5 border-[1.5px] bg-recibo px-4 py-3.5 ${border}`}>
      <Icon className={`size-6 flex-none ${titleColor}`} />
      <div className="min-w-0 space-y-1">
        <p className={`text-[17px] leading-snug font-medium ${titleColor}`}>{title}</p>
        {children && <div className="text-sm leading-relaxed text-tinta-suave">{children}</div>}
      </div>
    </div>
  );
}

// ---------- Chips de status ----------
const chipStyles = {
  aberta: "border-sucesso text-sucesso",
  encerrada: "border-tinta-suave text-tinta-suave",
  aguardando: "border-atencao text-atencao",
  registrado: "border-carimbo text-carimbo",
  falha: "border-erro text-erro",
} as const;

export function Chip({ tone, children }: { tone: keyof typeof chipStyles; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex flex-none items-center gap-2 border-[1.5px] px-3 py-1.5 font-mono text-xs tracking-[0.1em] uppercase ${chipStyles[tone]}`}
    >
      {tone === "aberta" && <IconCheck className="size-3" />}
      {tone === "registrado" && <span className="size-2 bg-carimbo" aria-hidden="true" />}
      {tone === "aguardando" && <span className="size-2 border-[1.5px] border-atencao" aria-hidden="true" />}
      {tone === "falha" && <IconX className="size-3" />}
      {children}
    </span>
  );
}

// ---------- Carimbos ----------
export function StampRound({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`flex size-28 rotate-[14deg] items-center justify-center rounded-full border-[3px] border-double border-carimbo text-center font-mono text-[11px] leading-tight font-semibold tracking-[0.14em] text-carimbo mix-blend-multiply ${className}`}
    >
      {children}
    </div>
  );
}

export function StampBox({
  children,
  tone = "sucesso",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "sucesso" | "encerrada";
  className?: string;
}) {
  const color = tone === "sucesso" ? "border-sucesso text-sucesso" : "border-tinta-suave text-tinta-suave";
  return (
    <div
      className={`inline-block border-[3px] px-3.5 py-1.5 font-mono text-sm font-semibold tracking-[0.18em] ${color} ${className}`}
    >
      {children}
    </div>
  );
}

// Borda serrilhada embaixo de recibos.
export function ReceiptEdge() {
  const points = Array.from({ length: 40 }, (_, i) => `${320 - i * 8},0 ${316 - i * 8},12`).join(" ");
  return (
    <svg width="100%" height="12" viewBox="0 0 320 12" preserveAspectRatio="none" className="block" aria-hidden="true">
      <polygon fill="#FBF8F0" points={`0,0 320,0 ${points}`} />
    </svg>
  );
}

// Divisória tracejada de recibo.
export function Dashed() {
  return <div className="border-t border-dashed border-tinta" />;
}
