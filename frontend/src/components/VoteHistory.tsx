"use client";

import Link from "next/link";
import { useAccount } from "wagmi";
import AddressAvatar from "@/components/AddressAvatar";
import { etherscanTxUrl } from "@/components/TxLink";
import { Notice, SectionTitle, StampBox } from "@/components/ui";
import { formatDeadline, shortAddress } from "@/contracts/config";
import { useVoteRecords } from "@/lib/chainEvents";

// "Corrente pública" de uma enquete: todos os votos registrados, um por linha,
// e a conferência "votos na corrente = votos apurados pelo contrato".
export default function VoteHistory({
  pollId,
  options,
  totalVotes,
}: {
  pollId: bigint;
  options: readonly string[];
  totalVotes: bigint;
}) {
  const { address } = useAccount();
  const { data: votes, isLoading, error } = useVoteRecords({ pollId }, { refetchInterval: 15_000 });

  const heading = "Votos na corrente";

  if (error) {
    return (
      <section className="max-w-4xl space-y-4">
        <SectionTitle>{heading}</SectionTitle>
        <Notice tone="warn" title="Não conseguimos ler o histórico agora.">
          A contagem acima continua valendo: ela vem direto do contrato. Tente recarregar em instantes.
        </Notice>
      </section>
    );
  }

  if (isLoading || !votes) {
    return (
      <section className="max-w-4xl space-y-4">
        <SectionTitle>{heading}</SectionTitle>
        <p className="font-mono text-sm text-apagada" role="status">
          Lendo a corrente…
        </p>
      </section>
    );
  }

  const matches = BigInt(votes.length) === totalVotes;

  return (
    <section className="space-y-6">
      <div className="max-w-4xl">
        <SectionTitle aside="atualiza sozinho">{heading}</SectionTitle>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        {votes.length === 0 ? (
          <p className="text-lg text-tinta-suave">Nenhum voto registrado ainda.</p>
        ) : (
          <div className="overflow-x-auto rounded-[3px] border-[1.5px] border-tinta bg-recibo">
            <table className="w-full min-w-[560px] font-mono text-[13px]">
              <thead className="border-b-[1.5px] border-tinta bg-papel-2 text-left text-xs tracking-[0.1em] text-tinta-suave uppercase">
                <tr>
                  <th className="px-4 py-3 font-normal">Carteira</th>
                  <th className="px-4 py-3 font-normal">Opção</th>
                  <th className="px-4 py-3 font-normal">Bloco</th>
                  <th className="px-4 py-3 font-normal">Registrado em</th>
                  <th className="px-4 py-3 font-normal">
                    <span className="sr-only">Comprovante</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {votes.map((vote) => {
                  const isMe = address?.toLowerCase() === vote.voter.toLowerCase();
                  return (
                    <tr key={vote.txHash} className={`border-b border-tinta/20 last:border-0 ${isMe ? "bg-marcado" : ""}`}>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-2" title={vote.voter}>
                          <AddressAvatar address={vote.voter} size={20} />
                          {shortAddress(vote.voter)}
                          {isMe && <span className="text-carimbo">(você)</span>}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-serif text-[15px]">
                        {options[Number(vote.optionIndex)] ?? `Opção ${Number(vote.optionIndex) + 1}`}
                      </td>
                      <td className="px-4 py-3">#{vote.blockNumber.toString()}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{formatDeadline(vote.timestamp)}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link href={`/conferir?codigo=${vote.txHash}`} className="underline underline-offset-4">
                          conferir
                        </Link>{" "}
                        ·{" "}
                        <a
                          href={etherscanTxUrl(vote.txHash)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4"
                        >
                          etherscan ↗
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Conferência da apuração (como em U3-Resultado) */}
        <div className="rotate-[1.4deg] bg-recibo px-6 pt-6 pb-5 font-mono text-[13px] leading-relaxed drop-shadow-[0_22px_28px_rgba(27,26,23,0.2)]">
          <p className="text-xs tracking-[0.12em] text-apagada">CONFERÊNCIA DA APURAÇÃO</p>
          <p className="mt-1 font-serif text-2xl leading-tight font-medium">
            {matches ? "Todo voto na corrente foi contado." : "A contagem ainda está atualizando…"}
          </p>
          <div className="my-4 border-t border-dashed border-tinta" />
          <dl className="space-y-1">
            <div className="flex justify-between">
              <dt className="text-apagada">Votos na corrente</dt>
              <dd>{votes.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-apagada">Votos apurados</dt>
              <dd>{totalVotes.toString()}</dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt>Diferença</dt>
              <dd>{Math.abs(votes.length - Number(totalVotes))}</dd>
            </div>
          </dl>
          <div className="my-4 border-t border-dashed border-tinta" />
          <div className="flex items-center justify-between gap-3">
            <span className="max-w-[170px] text-xs text-tinta-suave">
              Cada linha ao lado é um evento <span className="font-semibold">Voted</span> gravado num bloco.
            </span>
            {matches && <StampBox className="-rotate-[5deg]">CONFERE</StampBox>}
          </div>
        </div>
      </div>
    </section>
  );
}
