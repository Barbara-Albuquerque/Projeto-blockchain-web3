import { Logo } from "@/components/ui";
import { VOTING_ADDRESS } from "@/contracts/voting";

const AUTHORS = ["Bárbara Rocha de Albuquerque", "Gustavo Pereira Cordeiro"];

// Rodapé centralizado: aviso de projeto acadêmico, autores e link do contrato.
export default function Footer() {
  return (
    <footer className="mt-auto border-t border-tinta/20">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col items-center gap-5 px-6 pt-12 pb-10 text-center sm:px-10 lg:px-18">
        <div className="flex items-center gap-2.5">
          <Logo size={26} />
          <span className="text-2xl leading-none font-bold tracking-[-0.01em]">Elo</span>
        </div>

        <p className="max-w-xl leading-relaxed text-pretty text-tinta-suave">
          Projeto prático da disciplina <strong className="font-medium text-tinta">Blockchain e Web 3.0</strong>. É um
          protótipo acadêmico: funciona na rede de testes Sepolia, sem valor real, e não deve ser usado em eleições
          oficiais.
        </p>

        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-[0.14em] text-apagada uppercase">Desenvolvido por</p>
          <ul className="flex flex-col gap-x-3 sm:flex-row sm:justify-center">
            {AUTHORS.map((name, i) => (
              <li key={name} className="text-lg font-medium">
                {name}
                {i < AUTHORS.length - 1 && (
                  <span className="hidden pl-3 text-apagada sm:inline" aria-hidden="true">
                    ·
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="w-full max-w-xs border-t border-dashed border-tinta/40" />

        <a
          href={`https://sepolia.etherscan.io/address/${VOTING_ADDRESS}#code`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-mono text-xs break-all text-apagada underline underline-offset-4"
        >
          Contrato {VOTING_ADDRESS.slice(0, 6)}…{VOTING_ADDRESS.slice(-4)} · ver no Etherscan ↗
        </a>
      </div>
    </footer>
  );
}
