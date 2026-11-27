import Link from "next/link";
import ContractReceipt from "@/components/ContractReceipt";
import PollList from "@/components/PollList";
import { buttonPrimary, DisplayTitle, Eyebrow, IconCheck, IconX, linkMono } from "@/components/ui";

const STEPS = [
  {
    title: "Você conecta a carteira.",
    text: "Ela funciona como o seu título de eleitor. Cada carteira vota uma única vez em cada enquete.",
  },
  {
    title: "Você marca a cédula.",
    text: "Escolha uma opção e revise. Até confirmar no MetaMask, nada foi enviado e dá para mudar de ideia.",
  },
  {
    title: "O voto entra na corrente.",
    text: "Ele é gravado num bloco da Sepolia e não pode mais ser alterado, apagado ou repetido.",
  },
  {
    title: "Qualquer pessoa confere.",
    text: "Com o código do comprovante, dá para ver no Etherscan em qual bloco o voto entrou e conferir a contagem.",
  },
];

const DOES = [
  "Registra cada voto, em ordem, sem apagar nada.",
  "Impede votar duas vezes com a mesma carteira.",
  "Encerra a votação sozinha quando o prazo acaba.",
  "Deixa qualquer pessoa conferir a contagem.",
];

const DOES_NOT = [
  "Não esconde o voto: ele fica visível na corrente, ligado à carteira.",
  "Não garante que cada carteira seja uma pessoa diferente.",
  "Não é uma eleição oficial: é um protótipo acadêmico na rede de testes.",
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-6 pt-10 pb-20 sm:px-10 lg:px-18 lg:pt-14">
      {/* Abertura: título à esquerda, extrato da corrente à direita */}
      <section className="grid items-center gap-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16 xl:gap-24">
        <div className="max-w-[660px] space-y-7">
          <Eyebrow>Votação na corrente · rede Sepolia</Eyebrow>
          <DisplayTitle accent="pública." className="lg:text-[80px] xl:text-[94px]">
            Cada voto fica registrado. A prova é
          </DisplayTitle>
          <p className="max-w-[540px] text-lg leading-relaxed text-pretty text-tinta-suave sm:text-xl">
            Crie uma enquete, vote com a sua carteira e acompanhe o resultado. Tudo fica gravado na corrente: qualquer
            pessoa pode conferir a contagem, sem depender de ninguém.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 pt-1">
            <a href="#enquetes" className={buttonPrimary}>
              Ver enquetes
            </a>
            <Link href="/criar" className={linkMono}>
              Criar uma enquete
            </Link>
          </div>
        </div>
        <div className="pt-6 lg:pt-0">
          <ContractReceipt />
        </div>
      </section>

      <ol className="mt-16 flex flex-col gap-3 border-t border-tinta/25 pt-5 font-mono text-sm text-tinta-suave sm:flex-row sm:gap-14">
        <li className="flex gap-3">
          <span className="font-semibold text-carimbo">01</span>Conecte sua carteira
        </li>
        <li className="flex gap-3">
          <span className="font-semibold text-carimbo">02</span>Marque sua opção
        </li>
        <li className="flex gap-3">
          <span className="font-semibold text-carimbo">03</span>Guarde e confira o comprovante
        </li>
      </ol>

      {/* Lista de enquetes */}
      <section id="enquetes" className="mt-20 max-w-4xl scroll-mt-8 space-y-6">
        <PollList />
      </section>

      {/* Como funciona (baseado em U1-Como-funciona) */}
      <section id="como-funciona" className="mt-28 space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="space-y-5">
            <Eyebrow>Como funciona</Eyebrow>
            <DisplayTitle as="h2" accent="mistério." className="lg:text-[72px]">
              Quatro passos.
              <br />
              Nenhum
            </DisplayTitle>
          </div>
          <p className="max-w-[360px] text-lg leading-relaxed text-pretty text-tinta-suave">
            Votar aqui é parecido com votar em papel. A diferença é que a prova de que seu voto foi contado fica à vista
            de todos.
          </p>
        </div>

        <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title} className="space-y-3 border-t-2 border-tinta pt-4">
              <span className="block text-7xl leading-none font-medium tracking-[-0.03em] text-carimbo italic lg:text-[88px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-2xl leading-tight font-medium">{step.title}</p>
              <p className="leading-relaxed text-tinta-suave">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="space-y-4 rounded-[3px] border-[1.5px] border-tinta bg-recibo px-6 py-7 sm:px-8">
            <p className="text-3xl font-medium tracking-[-0.01em]">O que a corrente faz</p>
            <ul className="space-y-3">
              {DOES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[17px] leading-snug">
                  <IconCheck className="mt-0.5 size-5.5 flex-none text-sucesso" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4 rounded-[3px] border-[1.5px] border-tinta bg-recibo px-6 py-7 sm:px-8">
            <p className="text-3xl font-medium tracking-[-0.01em]">O que ela não faz</p>
            <ul className="space-y-3">
              {DOES_NOT.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[17px] leading-snug">
                  <IconX className="mt-0.5 size-5.5 flex-none text-erro" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
