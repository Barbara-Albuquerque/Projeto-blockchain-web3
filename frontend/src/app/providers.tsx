"use client";

import "@rainbow-me/rainbowkit/styles.css";
import { type AvatarComponent, lightTheme, RainbowKitProvider, type Theme } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { WagmiProvider } from "wagmi";
import AddressAvatar from "@/components/AddressAvatar";
import { config } from "@/lib/wagmi";

// Janela "Conectar carteira" e menu da conta com a cara do Elo:
// papel de recibo, tinta, carimbo vermelho, cantos de 3px e fonte Fraunces.
const base = lightTheme();
const eloTheme: Theme = {
  ...base,
  colors: {
    ...base.colors,
    accentColor: "#1B1A17",
    accentColorForeground: "#EFE8D8",
    actionButtonBorder: "rgba(27,26,23,0.25)",
    actionButtonBorderMobile: "rgba(27,26,23,0.25)",
    actionButtonSecondaryBackground: "#EFE8D8",
    closeButton: "#1B1A17",
    closeButtonBackground: "#EFE8D8",
    connectButtonBackground: "#FBF8F0",
    connectButtonBackgroundError: "#8E1B1B",
    connectButtonInnerBackground: "#EFE8D8",
    connectButtonText: "#1B1A17",
    connectButtonTextError: "#FBF8F0",
    connectionIndicator: "#2F5D3A",
    downloadBottomCardBackground: "#FBF8F0",
    downloadTopCardBackground: "#EFE8D8",
    error: "#8E1B1B",
    generalBorder: "rgba(27,26,23,0.25)",
    generalBorderDim: "rgba(27,26,23,0.12)",
    menuItemBackground: "#F1E4C7",
    modalBackdrop: "rgba(27,26,23,0.45)",
    modalBackground: "#FBF8F0",
    modalBorder: "#1B1A17",
    modalText: "#1B1A17",
    modalTextDim: "#5E584A",
    modalTextSecondary: "#5E584A",
    profileAction: "#EFE8D8",
    profileActionHover: "#F1E4C7",
    profileForeground: "#FBF8F0",
    selectedOptionBorder: "#B03A22",
    standby: "#8A5A00",
  },
  fonts: {
    body: "var(--font-fraunces), Georgia, serif",
  },
  radii: {
    actionButton: "3px",
    connectButton: "3px",
    menuButton: "3px",
    modal: "3px",
    modalMobile: "3px",
  },
  shadows: {
    connectButton: "none",
    dialog: "0 22px 28px rgba(27,26,23,0.20)",
    profileDetailsAction: "none",
    selectedOption: "none",
    selectedWallet: "none",
    walletLogo: "none",
  },
  blurs: {
    modalOverlay: "blur(2px)",
  },
};

// Avatar usado dentro das janelas do RainbowKit (menu da conta).
const EloAvatar: AvatarComponent = ({ address, size }) => <AddressAvatar address={address} size={size} />;

// Envolve o app inteiro para que qualquer página consiga
// saber qual carteira está conectada e conversar com a blockchain.
export default function Providers({ children }: { children: React.ReactNode }) {
  // staleTime: reaproveita uma leitura recente em vez de repetir a consulta na hora.
  // refetchOnWindowFocus desligado: voltar para a aba não dispara várias consultas
  // de uma vez (isso ajuda a evitar o erro 429 dos RPCs públicos).
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 15_000, refetchOnWindowFocus: false } },
      }),
  );

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider locale="pt-BR" theme={eloTheme} avatar={EloAvatar}>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
