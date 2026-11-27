import Link from "next/link";
import EloConnectButton from "@/components/EloConnectButton";
import { Logo } from "@/components/ui";

// Cabeçalho que aparece em todas as páginas.
// No celular, a navegação desce para uma segunda linha.
export default function Header() {
  return (
    <header className="mx-auto w-full max-w-[1280px] flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 pt-4 pb-4 sm:px-10 lg:px-18 lg:pt-6">
      <Link href="/" className="flex items-center gap-3 no-underline hover:text-tinta">
        <Logo />
        <span className="text-[30px] leading-none font-bold tracking-[-0.01em]">Elo</span>
      </Link>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <nav aria-label="Principal" className="order-2 flex flex-wrap gap-x-6 font-mono text-sm sm:order-1">
          <Link href="/#enquetes" className="inline-flex min-h-11 items-center">
            Enquetes
          </Link>
          <Link href="/#como-funciona" className="inline-flex min-h-11 items-center">
            Como funciona
          </Link>
          <Link href="/criar" className="inline-flex min-h-11 items-center">
            Criar enquete
          </Link>
          <Link href="/conferir" className="inline-flex min-h-11 items-center">
            Conferir
          </Link>
          <Link href="/minha-carteira" className="inline-flex min-h-11 items-center">
            Minha carteira
          </Link>
        </nav>
        <div className="order-1 sm:order-2">
          <EloConnectButton size="sm" />
        </div>
      </div>
    </header>
  );
}
