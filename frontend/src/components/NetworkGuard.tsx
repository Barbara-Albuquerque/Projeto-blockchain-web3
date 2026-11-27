"use client";

import { useAccount, useSwitchChain } from "wagmi";
import { buttonPrimary, IconWarn } from "@/components/ui";
import { VOTING_CHAIN_ID } from "@/contracts/voting";
import { getErrorMessage } from "@/lib/errors";

// true quando há carteira conectada, mas numa rede diferente da Sepolia.
export function useIsWrongNetwork() {
  const { isConnected, chainId } = useAccount();
  return isConnected && chainId !== VOTING_CHAIN_ID;
}

// Botão que pede ao MetaMask para trocar para a Sepolia.
export function SwitchNetworkButton() {
  const { switchChain, isPending, error } = useSwitchChain();

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => switchChain({ chainId: VOTING_CHAIN_ID })}
        disabled={isPending}
        className={buttonPrimary}
      >
        {isPending ? "Confirme no MetaMask…" : "Trocar para Sepolia"}
      </button>
      {error && <p className="text-sm text-erro">{getErrorMessage(error)}</p>}
    </div>
  );
}

// Faixa de aviso no topo do site quando a carteira está na rede errada.
export default function NetworkBanner() {
  const wrongNetwork = useIsWrongNetwork();
  if (!wrongNetwork) return null;

  return (
    <div
      role="alert"
      className="mx-6 mb-2 flex flex-wrap items-center justify-between gap-4 border-[1.5px] border-atencao bg-recibo px-4 py-3 sm:mx-10 lg:mx-18 xl:mx-auto xl:w-[calc(1280px-9rem)]"
    >
      <div className="flex items-start gap-3">
        <IconWarn className="size-6 flex-none text-atencao" />
        <div>
          <p className="text-[17px] font-medium text-atencao">Sua carteira está em outra rede.</p>
          <p className="text-sm text-tinta-suave">O Elo funciona na Sepolia, a rede de testes do Ethereum.</p>
        </div>
      </div>
      <SwitchNetworkButton />
    </div>
  );
}
