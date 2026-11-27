import { ConnectButton } from "@rainbow-me/rainbowkit";
import PollList from "@/components/PollList";
import WalletStatus from "@/components/WalletStatus";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
        <h1 className="text-lg font-semibold">Urna Eletrônica Descentralizada</h1>
        <ConnectButton label="Conectar carteira" />
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-6 py-10">
        <WalletStatus />

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Enquetes</h2>
          <PollList />
        </section>
      </main>
    </div>
  );
}
