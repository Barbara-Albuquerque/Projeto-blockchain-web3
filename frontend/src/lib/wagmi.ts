import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import { injectedWallet, metaMaskWallet } from "@rainbow-me/rainbowkit/wallets";
import { createConfig, fallback, http } from "wagmi";
import { sepolia } from "wagmi/chains";

// Lista de RPCs para ler a Sepolia, em ordem de preferência.
// 1) O RPC próprio (NEXT_PUBLIC_SEPOLIA_RPC_URL), se existir.
// 2) RPCs públicos de reserva. Se um responder com erro (como 429, "muitas
//    requisições"), o app tenta o próximo em vez de falhar.
// "batch: true" junta várias consultas feitas ao mesmo tempo em um único pedido,
// o que reduz bastante o número de requisições e o risco de bloqueio.
const customRpc = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL;
const rpcUrls = [
  ...(customRpc ? [customRpc] : []),
  "https://ethereum-sepolia-rpc.publicnode.com",
  "https://sepolia.drpc.org",
  "https://11155111.rpc.thirdweb.com",
];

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
    [sepolia.id]: fallback(
      rpcUrls.map((url) => http(url, { batch: true, retryCount: 2, retryDelay: 800 })),
      { retryCount: 1 },
    ),
  },
  ssr: true,
});
