import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import NetworkBanner from "@/components/NetworkGuard";
import Providers from "./providers";

// Fraunces: títulos e texto. IBM Plex Mono: rótulos, códigos e dados.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Elo · Urna Eletrônica Descentralizada",
  description: "Votação on-chain na rede Sepolia: cada voto fica registrado e qualquer pessoa pode conferir.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${fraunces.variable} ${plexMono.variable} h-full antialiased`}>
      <body className="min-h-full text-tinta">
        <Providers>
          {/* Coluna da página inteira: o rodapé fica sempre no fim da tela. */}
          <div className="flex min-h-dvh flex-col">
            <Header />
            <NetworkBanner />
            {children}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
