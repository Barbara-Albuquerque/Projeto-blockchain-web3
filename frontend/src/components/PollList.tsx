"use client";

import Link from "next/link";
import CreatorLine from "@/components/CreatorLine";
import { Chip, Notice, SectionTitle } from "@/components/ui";
import { formatDeadline } from "@/contracts/config";
import { usePollCreation } from "@/lib/usePollCreation";
import { usePolls } from "@/lib/usePolls";

export default function PollList() {
  const { ids, polls, total, isLoading, error: countError } = usePolls();
  // Quem criou e quando (vem dos eventos PollCreated; a lista aparece mesmo antes disso carregar).
  const { data: creations } = usePollCreation(total);

  const title = <SectionTitle aside={total > 0 ? `${total} na corrente` : undefined}>Enquetes</SectionTitle>;

  if (countError) {
    return (
      <>
        {title}
        <Notice tone="error" title="Não conseguimos ler a corrente agora." role="alert">
          Verifique sua conexão e recarregue a página.
        </Notice>
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        {title}
        <p className="font-mono text-sm text-apagada" role="status">
          Lendo a corrente…
        </p>
      </>
    );
  }

  if (total === 0) {
    return (
      <>
        {title}
        <p className="text-lg text-tinta-suave">Nenhuma enquete criada ainda.</p>
      </>
    );
  }

  return (
    <>
      {title}
      <ul className="space-y-4">
        {polls?.map((poll, index) => {
          const id = ids[index];

          if (poll.status !== "success") {
            return (
              <li key={id.toString()}>
                <Notice tone="error" title={`Não foi possível carregar a enquete #${id}.`} />
              </li>
            );
          }

          const [pollTitle, options, deadline, creator, totalVotes, open] = poll.result;

          return (
            <li key={id.toString()}>
              <Link
                href={`/enquete/${id}`}
                className="group block rounded-[3px] border-[1.5px] border-tinta bg-recibo px-5 py-4 no-underline transition-shadow hover:text-tinta hover:shadow-[0_14px_20px_rgba(27,26,23,0.14)] sm:px-6 sm:py-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-xs tracking-[0.12em] text-apagada uppercase">Enquete #{id.toString()}</p>
                    <h3 className="text-2xl leading-tight font-medium group-hover:text-carimbo">{pollTitle}</h3>
                  </div>
                  <Chip tone={open ? "aberta" : "encerrada"}>{open ? "Aberta" : "Encerrada"}</Chip>
                </div>
                <p className="mt-3 font-mono text-[13px] text-tinta-suave">
                  {options.length} opções · {totalVotes.toString()} voto(s) · {open ? "encerra" : "encerrou"} em{" "}
                  {formatDeadline(deadline)}
                </p>
                <div className="mt-3 border-t border-dashed border-tinta/30 pt-3">
                  <CreatorLine creator={creator} creation={creations?.get(id.toString())} />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
