"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import CopyButton from "@/components/CopyButton";
import CreatorLine from "@/components/CreatorLine";
import Receipt from "@/components/Receipt";
import ResultsPanel from "@/components/ResultsPanel";
import TxLink from "@/components/TxLink";
import VoteHistory from "@/components/VoteHistory";
import { buttonPrimary, Chip, DisplayTitle, Eyebrow, IconClock, linkMono, Notice, StampBox } from "@/components/ui";
import WalletRequired from "@/components/WalletRequired";
import { formatDeadline, votingContract } from "@/contracts/config";
import { getErrorMessage } from "@/lib/errors";
import { usePollCreation } from "@/lib/usePollCreation";

export default function VotePanel() {
  const params = useParams<{ id: string }>();
  const isValidId = /^\d+$/.test(params.id);
  const pollId = isValidId ? BigInt(params.id) : BigInt(0);

  const { address } = useAccount();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<number | null>(null);
  const [reviewed, setReviewed] = useState(false);

  // Lê os dados da enquete.
  const { data: poll, isLoading, error: pollError } = useReadContract({
    ...votingContract,
    functionName: "getPoll",
    args: [pollId],
    // Recarrega a cada 10s para perceber quando o prazo acaba.
    query: { enabled: isValidId, refetchInterval: 10_000 },
  });

  // Pergunta ao contrato se esta carteira já votou.
  const { data: alreadyVoted } = useReadContract({
    ...votingContract,
    functionName: "hasVoted",
    args: address ? [pollId, address] : undefined,
    query: { enabled: isValidId && Boolean(address) },
  });

  // Quem criou e quando (do evento PollCreated). Passamos id + 1 como "quantidade" de enquetes.
  const { data: creations } = usePollCreation(isValidId ? Number(pollId) + 1 : 0);

  const { writeContract, data: hash, isPending: isSigning, error: writeError } = useWriteContract();
  const {
    data: receipt,
    isLoading: isConfirming,
    isSuccess,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash, chainId: votingContract.chainId });

  // Depois de confirmado, recarrega os dados (total de votos, "já votou" etc.).
  useEffect(() => {
    if (isSuccess) queryClient.invalidateQueries();
  }, [isSuccess, queryClient]);

  if (!isValidId || pollError) {
    return (
      <Notice tone="error" title="Enquete não encontrada." role="alert">
        Confira o endereço ou volte para a lista de enquetes.
      </Notice>
    );
  }

  if (isLoading || !poll) {
    return (
      <p className="font-mono text-sm text-apagada" role="status">
        Lendo a corrente…
      </p>
    );
  }

  const [title, options, deadline, creator, totalVotes, open] = poll;

  function handleVote() {
    if (selected === null || !reviewed) return;
    writeContract({
      ...votingContract,
      functionName: "vote",
      args: [pollId, BigInt(selected)],
    });
  }

  const busy = isSigning || isConfirming;
  const txError = writeError ?? receiptError;

  // Conteúdo da coluna da direita: cédula, comprovante ou estado.
  let side: React.ReactNode;

  if (isSuccess && hash) {
    side = (
      <div className="flex flex-col gap-8">
        <Receipt
          kind="COMPROVANTE DE VOTO"
          hash={hash}
          blockNumber={receipt?.blockNumber}
          rows={[
            { label: "Enquete", value: `#${pollId}` },
            { label: "Seu voto", value: selected !== null ? options[selected] : "—" },
          ]}
        />
        <div className="flex flex-wrap items-center gap-3.5">
          <CopyButton text={hash} />
          <Link href={`/conferir?codigo=${hash}`} className={linkMono}>
            Conferir comprovante
          </Link>
          <TxLink hash={hash} label="Ver no Etherscan" />
        </div>
      </div>
    );
  } else if (!open) {
    side = (
      <div className="space-y-4 rounded-[3px] border-[1.5px] border-tinta bg-recibo p-6">
        <StampBox tone="encerrada" className="rotate-3">
          ENCERRADA
        </StampBox>
        <p className="text-2xl leading-tight font-medium">A votação terminou em {formatDeadline(deadline)}.</p>
        <p className="leading-relaxed text-tinta-suave">Não é mais possível votar. O resultado abaixo é o final.</p>
      </div>
    );
  } else {
    side = (
      <WalletRequired action="votar">
        {alreadyVoted ? (
          <div className="space-y-4 rounded-[3px] border-[1.5px] border-tinta bg-recibo p-6">
            <Chip tone="registrado">Já votou</Chip>
            <p className="text-2xl leading-tight font-medium">Seu voto já foi registrado.</p>
            <p className="leading-relaxed text-tinta-suave">
              Cada carteira vota uma única vez. Acompanhe o resultado abaixo.
            </p>
          </div>
        ) : (
          <Ballot
            title={title}
            options={options}
            selected={selected}
            onSelect={(index) => {
              setSelected(index);
              setReviewed(false);
            }}
            reviewed={reviewed}
            onReviewedChange={setReviewed}
            busy={busy}
            onSubmit={handleVote}
            feedback={
              <>
                {isSigning && <Notice tone="warn" title="Confirme a transação no MetaMask…" role="status" />}
                {isConfirming && (
                  <Notice tone="warn" title="Registrando seu voto…" role="status">
                    Não feche esta página. Leva alguns segundos. <TxLink hash={hash} />
                  </Notice>
                )}
                {txError && !busy && <Notice tone="error" title={getErrorMessage(txError)} role="alert" />}
              </>
            }
          />
        )}
      </WalletRequired>
    );
  }

  return (
    <div className="flex flex-col gap-16">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)] lg:gap-16">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-4">
            <Eyebrow>Enquete #{pollId.toString()}</Eyebrow>
            <Chip tone={open ? "aberta" : "encerrada"}>{open ? "Aberta" : "Encerrada"}</Chip>
          </div>
          <DisplayTitle className="sm:text-5xl lg:text-[56px]">{title}</DisplayTitle>
          <p className="flex items-center gap-2 font-mono text-sm text-tinta-suave">
            <IconClock className="size-5 flex-none" />
            {open ? "Encerra" : "Encerrou"} em {formatDeadline(deadline)} · {totalVotes.toString()} voto(s)
          </p>
          <CreatorLine creator={creator} creation={creations?.get(pollId.toString())} withLink />
          {isSuccess ? (
            <div className="space-y-4">
              <DisplayTitle as="h2" accent="registrado." className="sm:text-5xl">
                Voto
              </DisplayTitle>
              <p className="text-lg leading-relaxed text-tinta-suave">
                Seu voto foi gravado na corrente. O comprovante prova que ele entrou na contagem.
              </p>
            </div>
          ) : (
            open && (
              <Notice tone="info" title="Seu voto é público.">
                Ele fica gravado na corrente junto com o endereço da sua carteira. Qualquer pessoa pode conferir a
                contagem.
              </Notice>
            )
          )}
        </div>
        <div>{side}</div>
      </div>

      <ResultsPanel pollId={pollId} open={open} />

      <VoteHistory pollId={pollId} options={options} totalVotes={totalVotes} />
    </div>
  );
}

// Cédula de votação: marque um X, confirme que revisou e registre.
function Ballot({
  title,
  options,
  selected,
  onSelect,
  reviewed,
  onReviewedChange,
  busy,
  onSubmit,
  feedback,
}: {
  title: string;
  options: readonly string[];
  selected: number | null;
  onSelect: (index: number) => void;
  reviewed: boolean;
  onReviewedChange: (value: boolean) => void;
  busy: boolean;
  onSubmit: () => void;
  feedback: React.ReactNode;
}) {
  return (
    <div className="flex flex-col bg-recibo drop-shadow-[0_22px_28px_rgba(27,26,23,0.2)]">
      <div className="flex items-end justify-between gap-4 border-b-2 border-tinta px-5 pt-6 pb-4 sm:px-6">
        <div className="min-w-0 space-y-1">
          <p className="font-mono text-xs tracking-[0.14em] text-apagada uppercase">Cédula de votação</p>
          <p className="truncate text-2xl font-medium">{title}</p>
        </div>
        <p className="flex-none text-right font-mono text-xs text-apagada">
          Escolha uma
          <br />
          opção
        </p>
      </div>

      <fieldset disabled={busy}>
        <legend className="sr-only">Opções de voto</legend>
        {options.map((option, index) => {
          const isOn = selected === index;
          return (
            <label
              key={index}
              className={`flex min-h-18 cursor-pointer items-center gap-4 border-b border-tinta/25 px-5 py-3 has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-carimbo sm:gap-5 sm:px-6 ${
                isOn ? "bg-marcado" : "hover:bg-[#F6EFDD]"
              }`}
            >
              <input
                type="radio"
                name="ballot"
                className="sr-only"
                checked={isOn}
                onChange={() => onSelect(index)}
              />
              <span className="flex size-8 flex-none items-center justify-center border-2 border-tinta bg-recibo">
                {isOn && (
                  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                    <path d="M3 3l16 16M19 3L3 19" stroke="#B03A22" strokeWidth="3" strokeLinecap="round" fill="none" />
                  </svg>
                )}
              </span>
              <span className="w-10 flex-none text-3xl leading-none font-bold sm:w-12 sm:text-4xl">{index + 1}</span>
              <span className="text-xl font-medium">{option}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="flex flex-col gap-4 bg-canhoto px-5 pt-5 pb-6 sm:px-6">
        <div>
          <p className="font-mono text-xs tracking-[0.12em] text-apagada uppercase">Sua escolha</p>
          <p className="text-2xl font-medium">{selected !== null ? options[selected] : "Nenhuma ainda"}</p>
        </div>

        {selected !== null && (
          <>
            <Notice tone="warn" title="Depois de registrado, não muda.">
              Não é possível votar de novo nem desfazer.
            </Notice>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[17px]">
              <input
                type="checkbox"
                checked={reviewed}
                onChange={(e) => onReviewedChange(e.target.checked)}
                disabled={busy}
                className="size-5.5 accent-carimbo"
              />
              Revisei minha escolha
            </label>
          </>
        )}

        {feedback}

        <button
          type="button"
          onClick={onSubmit}
          disabled={selected === null || !reviewed || busy}
          className={`${buttonPrimary} sm:self-start`}
        >
          {busy ? "Registrando…" : "Registrar meu voto"}
        </button>
      </div>
    </div>
  );
}
