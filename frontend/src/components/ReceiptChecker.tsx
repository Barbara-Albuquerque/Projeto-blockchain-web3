"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { parseEventLogs, TransactionReceiptNotFoundError } from "viem";
import { usePublicClient } from "wagmi";
import AddressAvatar from "@/components/AddressAvatar";
import { etherscanTxUrl } from "@/components/TxLink";
import { buttonPrimary, Chip, fieldInput, fieldLabel, IconChain, linkMono, Notice, StampBox } from "@/components/ui";
import { formatDeadline, shortAddress, votingContract } from "@/contracts/config";
import { VOTING_ABI, VOTING_ADDRESS, VOTING_CHAIN_ID } from "@/contracts/voting";

const HASH_RE = /^0x[0-9a-fA-F]{64}$/;

// Remove espaços e quebras de linha (o recibo mostra o código em grupos).
function normalize(input: string) {
  const compact = input.replace(/\s+/g, "");
  return compact.startsWith("0x") ? compact : `0x${compact}`;
}

type CheckResult =
  | { found: false; reason: "not-found" | "other-contract" | "failed" }
  | {
      found: true;
      kind: "vote" | "creation";
      pollId: bigint;
      pollTitle: string;
      optionLabel?: string;
      wallet: `0x${string}`;
      blockNumber: bigint;
      timestamp: bigint;
      hash: `0x${string}`;
    };

export default function ReceiptChecker() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const client = usePublicClient({ chainId: VOTING_CHAIN_ID });

  // O código pode vir da URL (/conferir?codigo=0x...) ou ser colado no campo.
  const fromUrl = searchParams.get("codigo") ?? "";
  const [input, setInput] = useState(fromUrl);
  const [inputError, setInputError] = useState<string | null>(null);
  const hash = HASH_RE.test(normalize(fromUrl)) ? (normalize(fromUrl) as `0x${string}`) : null;

  const { data: result, isFetching, error } = useQuery({
    queryKey: ["checkReceipt", hash],
    enabled: Boolean(client && hash),
    retry: false,
    queryFn: async (): Promise<CheckResult> => {
      if (!client || !hash) return { found: false, reason: "not-found" };

      // 1) A transação existe na Sepolia?
      let receipt;
      try {
        receipt = await client.getTransactionReceipt({ hash });
      } catch (e) {
        if (e instanceof TransactionReceiptNotFoundError) return { found: false, reason: "not-found" };
        throw e;
      }

      // 2) Ela deu certo?
      if (receipt.status !== "success") return { found: false, reason: "failed" };

      // 3) Ela gerou um evento do contrato da urna (um voto ou a criação de uma enquete)?
      // Não checamos o "destino" da transação: carteiras como o MetaMask podem passar
      // por uma conta inteligente antes de chegar à urna. O que prova o registro é o evento.
      const events = parseEventLogs({ abi: VOTING_ABI, logs: receipt.logs }).filter(
        (e) => e.address.toLowerCase() === VOTING_ADDRESS.toLowerCase(),
      );
      const voted = events.find((e) => e.eventName === "Voted");
      const created = events.find((e) => e.eventName === "PollCreated");
      const event = voted ?? created;
      if (!event) return { found: false, reason: "other-contract" };

      const pollId = event.args.pollId;
      const [block, poll] = await Promise.all([
        client.getBlock({ blockNumber: receipt.blockNumber }),
        client.readContract({ ...votingContract, functionName: "getPoll", args: [pollId] }),
      ]);
      const [pollTitle, options] = poll;

      if (voted) {
        return {
          found: true,
          kind: "vote",
          pollId,
          pollTitle,
          optionLabel: options[Number(voted.args.optionIndex)],
          wallet: voted.args.voter,
          blockNumber: receipt.blockNumber,
          timestamp: block.timestamp,
          hash,
        };
      }
      return {
        found: true,
        kind: "creation",
        pollId,
        pollTitle,
        wallet: created!.args.creator,
        blockNumber: receipt.blockNumber,
        timestamp: block.timestamp,
        hash,
      };
    },
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const code = normalize(input.trim());
    if (!HASH_RE.test(code)) {
      setInputError("O código tem 64 caracteres (letras de a a f e números), com ou sem 0x no começo.");
      return;
    }
    setInputError(null);
    router.replace(`${pathname}?codigo=${code}`, { scroll: false });
  }

  return (
    <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-18">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="codigo" className={fieldLabel}>
            Código do comprovante
          </label>
          <textarea
            id="codigo"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={2}
            spellCheck={false}
            placeholder="0x7be2c91f03a4d5e8…"
            aria-invalid={Boolean(inputError)}
            className={`${fieldInput} h-auto resize-none bg-recibo px-3 py-3 text-base leading-relaxed break-all`}
          />
          {inputError ? (
            <p className="text-[13px] text-erro">{inputError}</p>
          ) : (
            <p className="text-[13px] text-apagada">Está no comprovante que aparece depois de votar ou criar uma enquete.</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <button type="submit" className={buttonPrimary} disabled={isFetching}>
            {isFetching ? "Conferindo…" : "Conferir"}
          </button>
          <Link href="/minha-carteira" className={linkMono}>
            Onde está meu código?
          </Link>
        </div>
      </form>

      <div aria-live="polite">
        {!hash && (
          <div className="flex items-start gap-4 border-[1.5px] border-dashed border-tinta/50 p-6 text-tinta-suave">
            <IconChain className="size-7 flex-none" />
            <p className="leading-relaxed">
              O resultado aparece aqui. Mostramos em qual bloco o registro entrou, em qual enquete e por qual carteira.
            </p>
          </div>
        )}

        {hash && isFetching && (
          <p className="font-mono text-sm text-apagada" role="status">
            Procurando na corrente…
          </p>
        )}

        {hash && !isFetching && error && (
          <Notice tone="error" title="Não conseguimos consultar a corrente agora." role="alert">
            Verifique sua conexão e tente de novo em instantes.
          </Notice>
        )}

        {hash && !isFetching && result && !result.found && <NotFound reason={result.reason} />}

        {hash && !isFetching && result?.found && (
          <div className="relative -rotate-[0.6deg] space-y-4 rounded-[3px] border-[1.5px] border-sucesso bg-recibo px-6 py-6 drop-shadow-[0_16px_22px_rgba(27,26,23,0.14)] sm:px-7">
            <Chip tone="aberta">Conferido</Chip>
            <p className="text-3xl leading-tight font-medium tracking-[-0.01em]">
              Encontrado no bloco #{result.blockNumber.toString()}.
            </p>
            <dl className="space-y-1.5 font-mono text-[13.5px] leading-normal">
              <Row label="Registro">{result.kind === "vote" ? "Voto" : "Criação de enquete"}</Row>
              <Row label="Enquete">
                <Link href={`/enquete/${result.pollId}`} className="underline underline-offset-4">
                  #{result.pollId.toString()} · {result.pollTitle}
                </Link>
              </Row>
              {result.kind === "vote" && <Row label="Opção">{result.optionLabel ?? "—"}</Row>}
              <Row label="Carteira">
                <span className="inline-flex items-center gap-1.5" title={result.wallet}>
                  <AddressAvatar address={result.wallet} size={18} />
                  {shortAddress(result.wallet)}
                </span>
              </Row>
              <Row label="Selado em">{formatDeadline(result.timestamp)}</Row>
            </dl>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-tinta/50 pt-3">
              <a
                href={etherscanTxUrl(result.hash)}
                target="_blank"
                rel="noopener noreferrer"
                className={linkMono}
              >
                Ver no Etherscan ↗
              </a>
              <StampBox className="-rotate-[5deg]">CONFERE</StampBox>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="flex-none text-apagada">{label}</dt>
      <dd className="min-w-0 text-right break-words">{children}</dd>
    </div>
  );
}

function NotFound({ reason }: { reason: "not-found" | "other-contract" | "failed" }) {
  const text = {
    "not-found": "Não achamos este código na rede Sepolia.",
    "other-contract": "Este código existe, mas não é um registro desta urna.",
    failed: "Esta transação foi recusada e não registrou nada.",
  }[reason];

  return (
    <div className="space-y-3 rounded-[3px] border-[1.5px] border-erro bg-recibo px-6 py-5">
      <Chip tone="falha">Não encontrado</Chip>
      <p className="text-2xl font-medium">{text}</p>
      <ul className="list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-tinta-suave">
        <li>Confira se copiou todos os caracteres.</li>
        <li>Registros recentes podem levar alguns segundos para aparecer.</li>
        <li>O código precisa ser de uma transação feita neste site.</li>
      </ul>
    </div>
  );
}
