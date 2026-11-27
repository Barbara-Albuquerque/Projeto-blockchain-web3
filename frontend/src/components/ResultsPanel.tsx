"use client";

import { useReadContract } from "wagmi";
import { Notice, SectionTitle } from "@/components/ui";
import { votingContract } from "@/contracts/config";

// Resultado da enquete com barras de progresso hachuradas (como em U3-Resultado).
// Atualiza sozinho a cada 10 segundos, para mostrar votos novos ao vivo.
export default function ResultsPanel({ pollId, open }: { pollId: bigint; open: boolean }) {
  const { data, isLoading, error } = useReadContract({
    ...votingContract,
    functionName: "getResults",
    args: [pollId],
    query: { refetchInterval: 10_000 },
  });

  const heading = open ? "Resultado parcial" : "Resultado final";

  if (error) {
    return (
      <section className="space-y-4">
        <SectionTitle>{heading}</SectionTitle>
        <Notice tone="error" title="Não foi possível carregar o resultado." role="alert" />
      </section>
    );
  }

  if (isLoading || !data) {
    return (
      <section className="space-y-4">
        <SectionTitle>{heading}</SectionTitle>
        <p className="font-mono text-sm text-apagada" role="status">
          Lendo a corrente…
        </p>
      </section>
    );
  }

  const [options, counts] = data;
  const total = counts.reduce((sum, count) => sum + count, BigInt(0));
  const highest = counts.reduce((max, count) => (count > max ? count : max), BigInt(0));

  return (
    <section className="max-w-4xl space-y-2" aria-live="polite">
      <SectionTitle aside={`${total.toString()} voto(s) · atualiza sozinho`}>{heading}</SectionTitle>

      <ul>
        {options.map((option, index) => {
          const count = counts[index];
          const percent = total > BigInt(0) ? (Number(count) / Number(total)) * 100 : 0;
          // Destaca a(s) opção(ões) com mais votos, se já houver algum voto.
          const isLeader = total > BigInt(0) && count === highest;

          return (
            <li
              key={index}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-tinta/25 py-5 sm:grid-cols-[230px_minmax(0,1fr)_120px] sm:gap-x-6"
            >
              <div className="col-span-2 flex min-w-0 items-center gap-4 sm:col-span-1">
                <span className="w-10 flex-none text-4xl leading-none font-bold sm:w-14 sm:text-[44px]">{index + 1}</span>
                <span className="min-w-0 text-lg font-medium break-words">
                  {option}
                  {isLeader && (
                    <span className="mt-0.5 block font-mono text-[11px] tracking-[0.1em] text-carimbo uppercase">
                      {open ? "na frente" : "mais votada"}
                    </span>
                  )}
                </span>
              </div>

              <div
                className="col-span-2 h-9 sm:col-span-1"
                role="progressbar"
                aria-label={option}
                aria-valuenow={Math.round(percent)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                {percent > 0 && (
                  <div
                    className={`h-full border-[1.5px] transition-[width] duration-500 ${
                      isLeader
                        ? "border-tinta bg-[repeating-linear-gradient(135deg,#1B1A17_0_2px,transparent_2px_7px)]"
                        : "border-tinta-suave bg-[repeating-linear-gradient(135deg,#3A372F_0_1.5px,transparent_1.5px_8px)]"
                    }`}
                    style={{ width: `${Math.max(percent, 2)}%` }}
                  />
                )}
              </div>

              <div className="col-start-3 row-start-1 text-right font-mono text-[13px] leading-snug sm:col-start-auto sm:row-start-auto">
                {count.toString()} voto(s)
                <br />
                <span className="text-apagada">{percent.toFixed(0)}%</span>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="pt-2 font-mono text-xs text-apagada">
        Os números são lidos direto do contrato na corrente. Ninguém consegue alterar a contagem.
      </p>
    </section>
  );
}
