"use client";

import { useAccount } from "wagmi";
import EloConnectButton from "@/components/EloConnectButton";
import { SwitchNetworkButton, useIsWrongNetwork } from "@/components/NetworkGuard";
import { IconWarn, Logo } from "@/components/ui";

// Só mostra o conteúdo (formulário, cédula) quando a carteira
// está conectada e na rede certa. Caso contrário, mostra o que falta fazer.
export default function WalletRequired({ action, children }: { action: string; children: React.ReactNode }) {
  const { isConnected } = useAccount();
  const wrongNetwork = useIsWrongNetwork();

  if (!isConnected) {
    return (
      <div className="space-y-4 rounded-[3px] border-[1.5px] border-tinta bg-recibo p-6">
        <div className="flex items-start gap-3">
          <Logo size={26} />
          <div className="space-y-1">
            <p className="text-xl font-medium">Conecte sua carteira para {action}.</p>
            <p className="text-sm leading-relaxed text-tinta-suave">
              A carteira funciona como o seu título de eleitor: cada uma vota uma única vez.
            </p>
          </div>
        </div>
        <EloConnectButton />
      </div>
    );
  }

  if (wrongNetwork) {
    return (
      <div className="space-y-4 border-[1.5px] border-atencao bg-recibo p-6">
        <div className="flex items-start gap-3">
          <IconWarn className="size-6 flex-none text-atencao" />
          <p className="text-xl font-medium text-atencao">Troque para a rede Sepolia para {action}.</p>
        </div>
        <SwitchNetworkButton />
      </div>
    );
  }

  return <>{children}</>;
}
