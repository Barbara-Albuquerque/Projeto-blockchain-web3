import Link from "next/link";
import { Suspense } from "react";
import VotePanel from "@/components/VotePanel";
import { linkMono } from "@/components/ui";

export default function PollPage() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 space-y-8 px-6 pt-6 pb-16 sm:px-10 lg:px-18 lg:pt-10">
      <Link href="/" className={linkMono}>
        ← Voltar para as enquetes
      </Link>
      <Suspense
        fallback={
          <p className="font-mono text-sm text-apagada" role="status">
            Lendo a corrente…
          </p>
        }
      >
        <VotePanel />
      </Suspense>
    </main>
  );
}
