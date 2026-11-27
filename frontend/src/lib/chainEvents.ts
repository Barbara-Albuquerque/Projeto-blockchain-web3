"use client";

import { useQuery } from "@tanstack/react-query";
import type { PublicClient } from "viem";
import { usePublicClient } from "wagmi";
import { VOTING_ABI, VOTING_ADDRESS, VOTING_CHAIN_ID, VOTING_DEPLOY_BLOCK } from "@/contracts/voting";

// Leitura do histórico da corrente: cada voto gera um evento Voted e cada
// enquete gera um evento PollCreated. Esses eventos ficam gravados nos blocos
// e qualquer pessoa pode lê-los, sem carteira e sem gastar gas.

export type VoteRecord = {
  pollId: bigint;
  voter: `0x${string}`;
  optionIndex: bigint;
  blockNumber: bigint;
  txHash: `0x${string}`;
  timestamp: bigint; // horário do bloco, em segundos
};

export type CreationRecord = {
  pollId: bigint;
  creator: `0x${string}`;
  title: string;
  blockNumber: bigint;
  txHash: `0x${string}`;
  timestamp: bigint;
};

// Busca o horário de cada bloco (um pedido por bloco diferente).
export async function blockTimes(client: PublicClient, blockNumbers: bigint[]) {
  const unique = [...new Set(blockNumbers)];
  const blocks = await Promise.all(unique.map((blockNumber) => client.getBlock({ blockNumber })));
  return new Map(blocks.map((b) => [b.number, b.timestamp]));
}

// Votos registrados, filtrando por enquete e/ou por carteira. Do mais recente para o mais antigo.
export function useVoteRecords(
  filter: { pollId?: bigint; voter?: `0x${string}` },
  options: { enabled?: boolean; refetchInterval?: number } = {},
) {
  const client = usePublicClient({ chainId: VOTING_CHAIN_ID });

  return useQuery({
    queryKey: ["voteRecords", VOTING_ADDRESS, filter.pollId?.toString(), filter.voter],
    enabled: Boolean(client) && (options.enabled ?? true),
    refetchInterval: options.refetchInterval,
    retry: 1,
    queryFn: async (): Promise<VoteRecord[]> => {
      if (!client) return [];
      const events = await client.getContractEvents({
        address: VOTING_ADDRESS,
        abi: VOTING_ABI,
        eventName: "Voted",
        args: { pollId: filter.pollId, voter: filter.voter },
        fromBlock: VOTING_DEPLOY_BLOCK,
        toBlock: "latest",
      });
      const times = await blockTimes(client, events.map((e) => e.blockNumber));
      return events
        .filter((e) => e.args.pollId !== undefined && e.args.voter && e.args.optionIndex !== undefined)
        .map((e) => ({
          pollId: e.args.pollId!,
          voter: e.args.voter!,
          optionIndex: e.args.optionIndex!,
          blockNumber: e.blockNumber,
          txHash: e.transactionHash,
          timestamp: times.get(e.blockNumber) ?? BigInt(0),
        }))
        .reverse();
    },
  });
}

// Enquetes criadas, opcionalmente só as de uma carteira. Da mais recente para a mais antiga.
export function useCreationRecords(filter: { creator?: `0x${string}` }, options: { enabled?: boolean } = {}) {
  const client = usePublicClient({ chainId: VOTING_CHAIN_ID });

  return useQuery({
    queryKey: ["creationRecords", VOTING_ADDRESS, filter.creator],
    enabled: Boolean(client) && (options.enabled ?? true),
    retry: 1,
    queryFn: async (): Promise<CreationRecord[]> => {
      if (!client) return [];
      const events = await client.getContractEvents({
        address: VOTING_ADDRESS,
        abi: VOTING_ABI,
        eventName: "PollCreated",
        args: { creator: filter.creator },
        fromBlock: VOTING_DEPLOY_BLOCK,
        toBlock: "latest",
      });
      const times = await blockTimes(client, events.map((e) => e.blockNumber));
      return events
        .filter((e) => e.args.pollId !== undefined && e.args.creator)
        .map((e) => ({
          pollId: e.args.pollId!,
          creator: e.args.creator!,
          title: e.args.title ?? "",
          blockNumber: e.blockNumber,
          txHash: e.transactionHash,
          timestamp: times.get(e.blockNumber) ?? BigInt(0),
        }))
        .reverse();
    },
  });
}
