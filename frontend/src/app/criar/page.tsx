import CreatePollForm from "@/components/CreatePollForm";
import { DisplayTitle, Eyebrow, Notice } from "@/components/ui";

export default function CreatePollPage() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 pt-10 pb-16 sm:px-10 lg:px-18 lg:pt-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lg:gap-16">
        <div className="space-y-6 lg:max-w-md">
          <Eyebrow>Nova votação</Eyebrow>
          <DisplayTitle accent="enquete.">Abra uma</DisplayTitle>
          <p className="text-lg leading-relaxed text-tinta-suave sm:text-xl">
            Defina a pergunta, as opções e por quanto tempo a votação fica aberta. Depois de registrada, ela não pode
            ser alterada nem apagada.
          </p>
          <Notice tone="warn" title="Criar custa uma pequena taxa (gas).">
            Na rede de testes Sepolia, essa taxa é paga com ETH de teste, sem valor real.
          </Notice>
        </div>
        <CreatePollForm />
      </div>
    </main>
  );
}
