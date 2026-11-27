"use client";

import { useReadContract, useReadContracts } from "wagmi";
import { votingContract } from "@/contracts/config";

// Lê todas as enquetes do contrato (da mais nova para a mais antiga).
// Usado pela lista e pelo recibo da home; o wagmi guarda em cache,
// então as duas telas não fazem leituras repetidas.
export function usePolls() {
  // 1) Quantas enquetes existem.
  const { data: pollCount, isLoading: loadingCount, error } = useReadContract({
    ...votingContract,
    functionName: "pollCount",
  });

  // 2) Uma leitura de getPoll(id) para cada enquete.
  const total = Number(pollCount ?? 0);
  const ids = Array.from({ length: total }, (_, i) => BigInt(total - 1 - i));

  const { data: polls, isLoading: loadingPolls } = useReadContracts({
    contracts: ids.map((id) => ({ ...votingContract, functionName: "getPoll", args: [id] }) as const),
    query: { enabled: total > 0 },
  });

  // Soma de votos e enquetes abertas, para o resumo da home.
  let totalVotes = 0;
  let openCount = 0;
  for (const poll of polls ?? []) {
    if (poll.status === "success") {
      totalVotes += Number(poll.result[4]);
      if (poll.result[5]) openCount += 1;
    }
  }

  return {
    ids,
    polls,
    total,
    totalVotes,
    openCount,
    isLoading: loadingCount || (total > 0 && loadingPolls),
    error,
  };
}
