import { VOTING_ABI, VOTING_ADDRESS, VOTING_CHAIN_ID } from "./voting";

// Dados básicos para falar com o contrato (sempre na Sepolia,
// mesmo que a carteira esteja em outra rede ou desconectada).
export const votingContract = {
  address: VOTING_ADDRESS,
  abi: VOTING_ABI,
  chainId: VOTING_CHAIN_ID,
} as const;

// Endereço abreviado: 0xb51b…3c54
export function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

// Converte o prazo do contrato (segundos desde 1970) em data legível.
export function formatDeadline(deadline: bigint) {
  return new Date(Number(deadline) * 1000).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
