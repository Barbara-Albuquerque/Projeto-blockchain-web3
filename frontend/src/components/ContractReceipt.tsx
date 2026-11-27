"use client";

import { Dashed, ReceiptEdge, StampRound } from "@/components/ui";
import { VOTING_ADDRESS } from "@/contracts/voting";
import { usePolls } from "@/lib/usePolls";

const ETHERSCAN_CONTRACT = `https://sepolia.etherscan.io/address/${VOTING_ADDRESS}#code`;

// Quebra o endereço do contrato em grupos, como os códigos do recibo.
function groupAddress(address: string) {
  const clean = address.replace(/^0x/, "").toLowerCase();
  return (clean.match(/.{1,8}/g) ?? []).reduce<string[]>((lines, group, i) => {
    if (i % 2 === 0) lines.push(group);
    else lines[lines.length - 1] += ` ${group}`;
    return lines;
  }, []);
}

// Recibo decorativo da home, mas com dados reais lidos do contrato.
export default function ContractReceipt() {
  const { total, totalVotes, openCount, isLoading } = usePolls();
  const value = (n: number) => (isLoading ? "…" : n.toString());

  return (
    <div className="relative mx-auto w-full max-w-[360px] rotate-[2.5deg] drop-shadow-[0_22px_28px_rgba(27,26,23,0.2)]">
      <div className="flex flex-col gap-3.5 bg-recibo px-7 pt-7 pb-5.5 font-mono text-[12.5px] leading-relaxed">
        <div className="text-center">
          <p className="font-semibold tracking-[0.14em]">ELO · URNA ELETRÔNICA</p>
          <p className="tracking-[0.1em]">EXTRATO DA CORRENTE</p>
        </div>
        <Dashed />
        <dl className="space-y-1">
          <div className="flex justify-between">
            <dt>Rede</dt>
            <dd>Sepolia</dd>
          </div>
          <div className="flex justify-between">
            <dt>Enquetes</dt>
            <dd>{value(total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Abertas agora</dt>
            <dd>{value(openCount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Votos registrados</dt>
            <dd>{value(totalVotes)}</dd>
          </div>
        </dl>
        <Dashed />
        <div className="space-y-1.5">
          <p className="tracking-[0.08em] text-apagada">CÓDIGO DO CONTRATO</p>
          <p className="text-[15px] leading-normal font-semibold tracking-[0.04em]">
            {groupAddress(VOTING_ADDRESS).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <a href={ETHERSCAN_CONTRACT} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Código-fonte verificado ↗
          </a>
        </div>
        <div
          aria-hidden="true"
          className="h-[38px] bg-[repeating-linear-gradient(90deg,#1B1A17_0_2px,transparent_2px_5px,#1B1A17_5px_6px,transparent_6px_10px,#1B1A17_10px_13px,transparent_13px_15px)]"
        />
        <p className="text-center text-apagada">Qualquer pessoa pode conferir.</p>
      </div>
      <ReceiptEdge />
      <StampRound className="absolute -top-8 -right-3 size-[108px] sm:-right-9">
        REGISTRADO
        <br />
        NA CADEIA
      </StampRound>
    </div>
  );
}
