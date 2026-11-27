import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import { injectedWallet, metaMaskWallet } from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http } from "wagmi";
import { sepolia } from "wagmi/chains";

// Carteiras que aparecem na janela "Conectar carteira".
// O MetaMask é a principal; "Navegador" cobre outras extensões instaladas.
const connectors = connectorsForWallets(
  [
    {
      groupName: "Carteiras",
      wallets: [metaMaskWallet, injectedWallet],
    },
  ],
  {
    appName: "Urna Eletrônica Descentralizada",
    // ID do WalletConnect: só é usado para conectar carteiras de celular via QR code.
    // Com a extensão do MetaMask no navegador, não é necessário.
    projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "urna-eletronica-dev",
  },
);

// Configuração do wagmi: em qual rede o app funciona e por onde ele lê a blockchain.
export const config = createConfig({
  connectors,
  chains: [sepolia],
  transports: {
    // Sem URL definida, usa um RPC público da Sepolia.
    [sepolia.id]: http(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL),
  },
  ssr: true,
});
