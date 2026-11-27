import MyWallet from "@/components/MyWallet";
import { DisplayTitle, Eyebrow } from "@/components/ui";

export default function MyWalletPage() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-10 px-6 pt-10 pb-16 sm:px-10 lg:px-18 lg:pt-14">
      <div className="max-w-2xl space-y-5">
        <Eyebrow>Minha carteira</Eyebrow>
        <DisplayTitle accent="registros.">Seus</DisplayTitle>
        <p className="text-lg leading-relaxed text-pretty text-tinta-suave sm:text-xl">
          Todos os votos e enquetes desta carteira, lidos direto da corrente. Cada um tem um comprovante que qualquer
          pessoa pode conferir.
        </p>
      </div>
      <MyWallet />
    </main>
  );
}
