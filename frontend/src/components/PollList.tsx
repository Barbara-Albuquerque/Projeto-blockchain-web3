"use client";

import { useReadContract, useReadContracts } from "wagmi";
import { VOTING_ABI, VOTING_ADDRESS, VOTING_CHAIN_ID } from "@/contracts/voting";

// Dados básicos para falar com o contrato (sempre na Sepolia,
// mesmo que a carteira esteja em outra rede ou desconectada).
const votingContract = {
  address: VOTING_ADDRESS,
  abi: VOTING_ABI,
  chainId: VOTING_CHAIN_ID,
} as const;

function formatDeadline(deadline: bigint) {
  return new Date(Number(deadline) * 1000).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export default function PollList() {
  // 1) Pergunta ao contrato quantas enquetes existem.
  const { data: pollCount, isLoading: loadingCount, error: countError } = useReadContract({
    ...votingContract,
    functionName: "pollCount",
  });

  // 2) Monta uma leitura de getPoll(id) para cada enquete, da mais nova para a mais antiga.
  const total = Number(pollCount ?? 0);
  const ids = Array.from({ length: total }, (_, i) => BigInt(total - 1 - i));

  const { data: polls, isLoading: loadingPolls } = useReadContracts({
    contracts: ids.map((id) => ({ ...votingContract, functionName: "getPoll", args: [id] }) as const),
    query: { enabled: total > 0 },
  });

  if (countError) {
    return <p className="text-red-600">Não foi possível ler o contrato. Tente recarregar a página.</p>;
  }

  if (loadingCount || (total > 0 && loadingPolls)) {
    return <p className="text-zinc-500">Carregando enquetes...</p>;
  }

  if (total === 0) {
    return <p className="text-zinc-500">Nenhuma enquete criada ainda.</p>;
  }

  return (
    <ul className="space-y-3">
      {polls?.map((poll, index) => {
        const id = ids[index];

        if (poll.status !== "success") {
          return (
            <li key={id.toString()} className="rounded-lg border border-zinc-200 p-4 text-red-600 dark:border-zinc-800">
              Erro ao carregar a enquete #{id.toString()}.
            </li>
          );
        }

        const [title, options, deadline, , totalVotes, open] = poll.result;

        return (
          <li key={id.toString()} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-500">Enquete #{id.toString()}</p>
                <h3 className="font-semibold">{title}</h3>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                  open
                    ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                    : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                }`}
              >
                {open ? "Aberta" : "Encerrada"}
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-500">
              {options.length} opções · {totalVotes.toString()} voto(s) ·{" "}
              {open ? "encerra" : "encerrou"} em {formatDeadline(deadline)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
