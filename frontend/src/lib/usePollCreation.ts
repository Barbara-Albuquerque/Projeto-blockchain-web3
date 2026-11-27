"use client";

import { useQuery } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import { VOTING_ABI, VOTING_ADDRESS, VOTING_CHAIN_ID, VOTING_DEPLOY_BLOCK } from "@/contracts/voting";

export type PollCreation = {
  creator: `0x${string}`;
  createdAt: bigint; // segundos desde 1970 (horário do bloco)
  blockNumber: bigint;
  txHash: `0x${string}`;
};

// O contrato não guarda a data de criação, mas cada enquete gera um evento
// PollCreated no bloco em que foi criada. Aqui buscamos esses eventos e o
// horário de cada bloco. Se a busca falhar, as telas só não mostram a data.
export function usePollCreation(pollCount: number) {
  const client = usePublicClient({ chainId: VOTING_CHAIN_ID });

  return useQuery({
    queryKey: ["pollCreated", VOTING_ADDRESS, pollCount],
    enabled: Boolean(client) && pollCount > 0,
    staleTime: 60_000,
    retry: 1,
    queryFn: async () => {
      if (!client) return new Map<string, PollCreation>();

      const events = await client.getContractEvents({
        address: VOTING_ADDRESS,
        abi: VOTING_ABI,
        eventName: "PollCreated",
        fromBlock: VOTING_DEPLOY_BLOCK,
        toBlock: "latest",
      });

      // Um pedido por bloco (várias enquetes podem estar no mesmo bloco).
      const blockNumbers = [...new Set(events.map((e) => e.blockNumber))];
      const blocks = await Promise.all(blockNumbers.map((blockNumber) => client.getBlock({ blockNumber })));
      const timeOf = new Map(blocks.map((b) => [b.number, b.timestamp]));

      const byPoll = new Map<string, PollCreation>();
      for (const e of events) {
        if (e.args.pollId === undefined || !e.args.creator) continue;
        byPoll.set(e.args.pollId.toString(), {
          creator: e.args.creator,
          createdAt: timeOf.get(e.blockNumber) ?? BigInt(0),
          blockNumber: e.blockNumber,
          txHash: e.transactionHash,
        });
      }
      return byPoll;
    },
  });
}
