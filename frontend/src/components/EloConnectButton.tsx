"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import AddressAvatar from "@/components/AddressAvatar";
import { buttonPrimary, IconWarn } from "@/components/ui";

// Botão de carteira desenhado com os estilos do Elo
// (o RainbowKit cuida da lógica e das janelas; nós cuidamos da aparência).
export default function EloConnectButton({ size = "md" }: { size?: "md" | "sm" }) {
  const compact = size === "sm" ? "min-h-11 px-4 py-2 text-base" : "";

  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, openAccountModal, openChainModal, mounted }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div aria-hidden={!ready} className={ready ? "" : "pointer-events-none opacity-0 select-none"}>
            {!connected ? (
              <button type="button" onClick={openConnectModal} className={`${buttonPrimary} ${compact}`}>
                Conectar carteira
              </button>
            ) : chain.unsupported ? (
              <button
                type="button"
                onClick={openChainModal}
                className="inline-flex min-h-11 items-center gap-2 rounded-[3px] border-[1.5px] border-atencao bg-recibo px-4 py-2 font-mono text-sm text-atencao"
              >
                <IconWarn className="size-5" />
                Rede errada
              </button>
            ) : (
              <button
                type="button"
                onClick={openAccountModal}
                className="inline-flex min-h-11 items-center gap-3 rounded-[3px] border-[1.5px] border-tinta bg-recibo px-4 py-2 font-mono text-sm hover:bg-marcado"
              >
                <span className="relative flex-none">
                  <AddressAvatar address={account.address} size={28} />
                  {/* bolinha verde = conectada */}
                  <span
                    className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-[1.5px] border-recibo bg-sucesso"
                    aria-hidden="true"
                  />
                </span>
                <span className="sr-only">Carteira conectada:</span>
                {account.displayName}
                {account.displayBalance && (
                  <span className="hidden border-l border-tinta/25 pl-3 text-apagada sm:inline">
                    {account.displayBalance}
                  </span>
                )}
              </button>
            )}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}
