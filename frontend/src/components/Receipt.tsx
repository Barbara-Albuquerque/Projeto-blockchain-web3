"use client";

import { useBlock } from "wagmi";
import { Dashed, ReceiptEdge, StampRound } from "@/components/ui";
import { VOTING_CHAIN_ID } from "@/contracts/voting";

// Quebra o código (hash) em grupos de 8 caracteres, como no recibo do design.
function groupHash(hash: string) {
  const clean = hash.replace(/^0x/, "");
  const groups = clean.match(/.{1,8}/g) ?? [];
  const lines: string[] = [];
  for (let i = 0; i < groups.length; i += 2) lines.push(groups.slice(i, i + 2).join(" "));
  return lines;
}

// Recibo de papel com o código da transação, o bloco e o carimbo "registrado".
export default function Receipt({
  kind,
  hash,
  blockNumber,
  rows,
}: {
  kind: string; // ex.: "COMPROVANTE DE VOTO"
  hash: `0x${string}`;
  blockNumber?: bigint;
  rows: { label: string; value: React.ReactNode }[];
}) {
  // Busca o horário do bloco para mostrar quando o registro aconteceu.
  const { data: block } = useBlock({ blockNumber, chainId: VOTING_CHAIN_ID, query: { enabled: Boolean(blockNumber) } });
  const registeredAt = block
    ? new Date(Number(block.timestamp) * 1000).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "medium" })
    : "…";

  return (
    <div className="relative mx-auto w-full max-w-[400px] rotate-[1.5deg] drop-shadow-[0_22px_28px_rgba(27,26,23,0.2)] lg:rotate-[2.5deg]">
      <div className="flex flex-col gap-4 bg-recibo px-6 pt-7 pb-6 font-mono text-[13px] leading-relaxed sm:px-7">
        <div className="text-center">
          <p className="font-semibold tracking-[0.14em]">ELO · URNA ELETRÔNICA</p>
          <p className="tracking-[0.1em]">{kind}</p>
        </div>
        <Dashed />
        <dl className="space-y-1">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4">
              <dt>{row.label}</dt>
              <dd className="min-w-0 truncate text-right">{row.value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <dt>Registro</dt>
            <dd>{registeredAt}</dd>
          </div>
        </dl>
        <Dashed />
        <div className="space-y-1.5">
          <p className="tracking-[0.08em] text-apagada">CÓDIGO DO COMPROVANTE</p>
          <p className="text-[15px] leading-normal font-semibold tracking-[0.04em] break-all">
            {groupHash(hash).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p>{blockNumber ? `Bloco #${blockNumber.toString()} · confirmado` : "Aguardando bloco…"}</p>
        </div>
        <div
          aria-hidden="true"
          className="h-10 bg-[repeating-linear-gradient(90deg,#1B1A17_0_2px,transparent_2px_5px,#1B1A17_5px_6px,transparent_6px_10px,#1B1A17_10px_13px,transparent_13px_15px)]"
        />
        <p className="text-center text-apagada">Guarde este código. Ele prova o registro.</p>
      </div>
      <ReceiptEdge />
      <StampRound className="absolute -top-8 -right-3 sm:-right-9">
        REGISTRADO
        <br />
        NA CADEIA
      </StampRound>
    </div>
  );
}
