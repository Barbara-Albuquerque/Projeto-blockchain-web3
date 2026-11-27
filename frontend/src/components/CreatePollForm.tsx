"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import CopyButton from "@/components/CopyButton";
import Receipt from "@/components/Receipt";
import TxLink from "@/components/TxLink";
import {
  buttonPrimary,
  buttonSecondary,
  DisplayTitle,
  fieldInput,
  fieldLabel,
  IconX,
  linkMono,
  Notice,
} from "@/components/ui";
import WalletRequired from "@/components/WalletRequired";
import { VOTING_ABI, VOTING_ADDRESS, VOTING_CHAIN_ID } from "@/contracts/voting";
import { getErrorMessage } from "@/lib/errors";

// Mesmos limites do contrato (MIN_OPTIONS e MAX_OPTIONS no Voting.sol).
const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

const UNITS = {
  minutos: 60,
  horas: 60 * 60,
  dias: 24 * 60 * 60,
} as const;
type Unit = keyof typeof UNITS;

export default function CreatePollForm() {
  return (
    <WalletRequired action="criar uma enquete">
      <Form />
    </WalletRequired>
  );
}

function Form() {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [duration, setDuration] = useState("1");
  const [unit, setUnit] = useState<Unit>("dias");
  const [formError, setFormError] = useState<string | null>(null);

  // writeContract envia a transação; "hash" é o código (número de protocolo) dela.
  const { writeContract, data: hash, isPending: isSigning, error: writeError, reset } = useWriteContract();

  // Espera a transação ser incluída num bloco da Sepolia.
  const {
    data: receipt,
    isLoading: isConfirming,
    isSuccess,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash, chainId: VOTING_CHAIN_ID });

  // Quando confirmar, avisa as outras telas para recarregarem as enquetes.
  useEffect(() => {
    if (isSuccess) queryClient.invalidateQueries();
  }, [isSuccess, queryClient]);

  function updateOption(index: number, value: string) {
    setOptions((current) => current.map((option, i) => (i === index ? value : option)));
  }

  function addOption() {
    setOptions((current) => (current.length < MAX_OPTIONS ? [...current, ""] : current));
  }

  function removeOption(index: number) {
    setOptions((current) => (current.length > MIN_OPTIONS ? current.filter((_, i) => i !== index) : current));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    // Validações iguais às do contrato, para avisar antes de gastar gas.
    const cleanTitle = title.trim();
    const cleanOptions = options.map((option) => option.trim());
    const durationNumber = Number(duration);

    if (!cleanTitle) return setFormError("Informe um título.");
    if (cleanOptions.some((option) => !option)) return setFormError("Preencha todas as opções.");
    if (new Set(cleanOptions).size !== cleanOptions.length) return setFormError("As opções não podem se repetir.");
    if (!Number.isInteger(durationNumber) || durationNumber <= 0) {
      return setFormError("A duração precisa ser um número inteiro maior que zero.");
    }

    writeContract({
      address: VOTING_ADDRESS,
      abi: VOTING_ABI,
      chainId: VOTING_CHAIN_ID,
      functionName: "createPoll",
      args: [cleanTitle, cleanOptions, BigInt(durationNumber * UNITS[unit])],
    });
  }

  function startOver() {
    reset();
    setTitle("");
    setOptions(["", ""]);
    setDuration("1");
    setUnit("dias");
  }

  if (isSuccess && hash) {
    return (
      <div className="flex flex-col gap-10">
        <div className="space-y-5">
          <DisplayTitle as="h2" accent="criada." className="sm:text-5xl">
            Enquete
          </DisplayTitle>
          <p className="text-lg leading-relaxed text-tinta-suave">
            Ela foi registrada na corrente e já aparece na lista. Compartilhe o link para as pessoas votarem.
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <Link href="/" className={buttonPrimary}>
              Ver enquetes
            </Link>
            <CopyButton text={hash} />
            <button type="button" onClick={startOver} className={linkMono}>
              Criar outra
            </button>
          </div>
          <TxLink hash={hash} />
        </div>
        <Receipt
          kind="REGISTRO DE ENQUETE"
          hash={hash}
          blockNumber={receipt?.blockNumber}
          rows={[
            { label: "Enquete", value: title.trim() },
            { label: "Opções", value: options.length },
          ]}
        />
      </div>
    );
  }

  const busy = isSigning || isConfirming;
  const txError = writeError ?? receiptError;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-7 bg-recibo px-6 pt-8 pb-7 drop-shadow-[0_22px_28px_rgba(27,26,23,0.16)] sm:px-8"
    >
      <p className={fieldLabel}>Ficha da enquete</p>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className={fieldLabel}>
          Título
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={busy}
          placeholder="Ex.: Qual o melhor dia para a reunião?"
          className={`${fieldInput} font-serif text-xl`}
        />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className={`${fieldLabel} mb-1.5`}>
          Opções ({MIN_OPTIONS} a {MAX_OPTIONS})
        </legend>
        {options.map((option, index) => (
          <div key={index} className="flex items-end gap-3">
            <span className="w-8 flex-none pb-2.5 text-2xl font-bold">{index + 1}</span>
            <input
              value={option}
              onChange={(e) => updateOption(index, e.target.value)}
              disabled={busy}
              placeholder={`Opção ${index + 1}`}
              aria-label={`Opção ${index + 1}`}
              className={`${fieldInput} font-serif`}
            />
            {options.length > MIN_OPTIONS && (
              <button
                type="button"
                onClick={() => removeOption(index)}
                disabled={busy}
                aria-label={`Remover opção ${index + 1}`}
                className="flex size-12 flex-none items-center justify-center rounded-[3px] border-[1.5px] border-tinta hover:text-carimbo"
              >
                <IconX className="size-5" />
              </button>
            )}
          </div>
        ))}
        {options.length < MAX_OPTIONS && (
          <button type="button" onClick={addOption} disabled={busy} className={`${linkMono} self-start`}>
            + Adicionar opção
          </button>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="duration" className={fieldLabel}>
          Duração
        </label>
        <div className="flex items-end gap-4">
          <input
            id="duration"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            disabled={busy}
            className={`${fieldInput} max-w-28`}
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as Unit)}
            disabled={busy}
            aria-label="Unidade da duração"
            className="h-13 rounded-none border-0 border-b-2 border-tinta bg-transparent px-1 font-mono text-lg focus:border-carimbo focus:outline-none"
          >
            <option value="minutos">minutos</option>
            <option value="horas">horas</option>
            <option value="dias">dias</option>
          </select>
        </div>
        <p className="text-[13px] text-apagada">A votação encerra sozinha quando o prazo acabar.</p>
      </div>

      {formError && <Notice tone="error" title={formError} role="alert" />}

      {/* Feedback da transação */}
      {isSigning && <Notice tone="warn" title="Confirme a transação no MetaMask…" role="status" />}
      {isConfirming && (
        <Notice tone="warn" title="Registrando na corrente…" role="status">
          Não feche esta página. Leva alguns segundos. <TxLink hash={hash} />
        </Notice>
      )}
      {txError && !busy && <Notice tone="error" title={getErrorMessage(txError)} role="alert" />}

      <div className="flex flex-wrap items-center gap-4 border-t border-dashed border-tinta/50 pt-6">
        <button type="submit" disabled={busy} className={buttonPrimary}>
          {busy ? "Registrando…" : "Criar enquete"}
        </button>
        <Link href="/" className={buttonSecondary}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
