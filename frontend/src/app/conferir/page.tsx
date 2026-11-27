import { Suspense } from "react";
import ReceiptChecker from "@/components/ReceiptChecker";
import { DisplayTitle, Eyebrow } from "@/components/ui";

export default function CheckReceiptPage() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-10 px-6 pt-10 pb-16 sm:px-10 lg:px-18 lg:pt-14">
      <div className="max-w-2xl space-y-5">
        <Eyebrow>Conferir comprovante</Eyebrow>
        <DisplayTitle accent="contagem?" className="lg:text-[72px]">
          Seu voto entrou na
        </DisplayTitle>
        <p className="text-lg leading-relaxed text-pretty text-tinta-suave sm:text-xl">
          Cole o código do comprovante. Mostramos em qual bloco ele entrou, sem precisar confiar no site: a resposta vem
          direto da corrente.
        </p>
      </div>
      <Suspense
        fallback={
          <p className="font-mono text-sm text-apagada" role="status">
            Carregando…
          </p>
        }
      >
        <ReceiptChecker />
      </Suspense>
    </main>
  );
}
