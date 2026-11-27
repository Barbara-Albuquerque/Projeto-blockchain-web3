"use client";

import { useAccount } from "wagmi";

// Mostra o estado da conexão com a carteira.
export default function WalletStatus() {
  const { address, isConnected, chain } = useAccount();

  if (!isConnected) {
    return <p className="text-zinc-500">Conecte sua carteira para votar.</p>;
  }

  return (
    <div className="space-y-1 text-sm">
      <p>
        <span className="text-zinc-500">Carteira:</span>{" "}
        <span className="font-mono">{address}</span>
      </p>
      <p>
        <span className="text-zinc-500">Rede:</span> {chain?.name ?? "não suportada"}
      </p>
    </div>
  );
}
