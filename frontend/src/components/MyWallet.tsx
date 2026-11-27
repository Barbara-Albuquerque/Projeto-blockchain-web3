"use client";

import Link from "next/link";
import { useAccount, useReadContracts } from "wagmi";
import AddressAvatar from "@/components/AddressAvatar";
import CopyButton from "@/components/CopyButton";
import { etherscanTxUrl } from "@/components/TxLink";
import { buttonSecondary, Chip, Notice, SectionTitle } from "@/components/ui";
import WalletRequired from "@/components/WalletRequired";
import { formatDeadline, votingContract } from "@/contracts/config";
import { useCreationRecords, useVoteRecords } from "@/lib/chainEvents";

export default function MyWallet() {
  return (
    <WalletRequired action="ver seus votos e enquetes">
      <WalletContent />
    </WalletRequired>
  );
}

function WalletContent() {
  const { address } = useAccount();
  const votes = useVoteRecords({ voter: address }, { enabled: Boolean(address) });
  const created = useCreationRecords({ creator: address }, { enabled: Boolean(address) });

  // Títulos e opções das enquetes em que votei (os eventos só guardam os números).
  const votedPollIds = [...new Set((votes.data ?? []).map((v) => v.pollId.toString()))].map((id) => BigInt(id));
  const { data: votedPolls } = useReadContracts({
    contracts: votedPollIds.map((id) => ({ ...votingContract, functionName: "getPoll", args: [id] }) as const),
    query: { enabled: votedPollIds.length > 0 },
  });
  const pollInfo = new Map(
    votedPollIds.map((id, i) => {
      const r = votedPolls?.[i];
      return [id.toString(), r?.status === "success" ? r.result : undefined];
    }),
  );

  if (!address) return null;

  return (
    <div className="space-y-16">
      {/* Cartão da carteira */}
      <div className="flex flex-wrap items-center gap-5 rounded-[3px] border-[1.5px] border-tinta bg-recibo p-5 sm:p-6">
        <AddressAvatar address={address} size={64} />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-mono text-xs tracking-[0.12em] text-apagada uppercase">Endereço público</p>
          <p className="font-mono text-[15px] font-semibold tracking-[0.02em] break-all">{address}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <CopyButton text={address} label="Copiar endereço" />
          <a
            href={`https://sepolia.etherscan.io/address/${address}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonSecondary}
          >
            Etherscan ↗
          </a>
        </div>
      </div>

      {/* Meus votos */}
      <section className="max-w-4xl space-y-5">
        <SectionTitle aside={votes.data ? `${votes.data.length} voto(s)` : undefined}>Meus votos</SectionTitle>
        {votes.error ? (
          <Notice tone="warn" title="Não conseguimos ler seus votos agora." />
        ) : !votes.data ? (
          <p className="font-mono text-sm text-apagada" role="status">
            Lendo a corrente…
          </p>
        ) : votes.data.length === 0 ? (
          <p className="text-lg text-tinta-suave">
            Você ainda não votou.{" "}
            <Link href="/#enquetes" className="underline underline-offset-4">
              Ver enquetes abertas
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {votes.data.map((vote) => {
              const info = pollInfo.get(vote.pollId.toString());
              return (
                <li
                  key={vote.txHash}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[3px] border-[1.5px] border-tinta bg-recibo px-5 py-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-xs tracking-[0.12em] text-apagada uppercase">
                      Enquete #{vote.pollId.toString()} · {formatDeadline(vote.timestamp)}
                    </p>
                    <Link href={`/enquete/${vote.pollId}`} className="block text-xl leading-tight font-medium">
                      {info?.[0] ?? "…"}
                    </Link>
                    <p className="text-tinta-suave">
                      Seu voto: <strong className="font-medium text-tinta">{info?.[1][Number(vote.optionIndex)] ?? "…"}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 font-mono text-[13px]">
                    <Chip tone="registrado">Bloco #{vote.blockNumber.toString()}</Chip>
                    <Link href={`/conferir?codigo=${vote.txHash}`} className="underline underline-offset-4">
                      Conferir comprovante
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Minhas enquetes */}
      <section className="max-w-4xl space-y-5">
        <SectionTitle aside={created.data ? `${created.data.length} enquete(s)` : undefined}>Minhas enquetes</SectionTitle>
        {created.error ? (
          <Notice tone="warn" title="Não conseguimos ler suas enquetes agora." />
        ) : !created.data ? (
          <p className="font-mono text-sm text-apagada" role="status">
            Lendo a corrente…
          </p>
        ) : created.data.length === 0 ? (
          <p className="text-lg text-tinta-suave">
            Você ainda não criou nenhuma enquete.{" "}
            <Link href="/criar" className="underline underline-offset-4">
              Criar uma enquete
            </Link>
          </p>
        ) : (
          <ul className="space-y-3">
            {created.data.map((poll) => (
              <li
                key={poll.txHash}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[3px] border-[1.5px] border-tinta bg-recibo px-5 py-4"
              >
                <div className="min-w-0 space-y-1">
                  <p className="font-mono text-xs tracking-[0.12em] text-apagada uppercase">
                    Enquete #{poll.pollId.toString()} · criada em {formatDeadline(poll.timestamp)}
                  </p>
                  <Link href={`/enquete/${poll.pollId}`} className="block text-xl leading-tight font-medium">
                    {poll.title}
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-4 font-mono text-[13px]">
                  <Link href={`/conferir?codigo=${poll.txHash}`} className="underline underline-offset-4">
                    Conferir
                  </Link>
                  <a
                    href={etherscanTxUrl(poll.txHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    Etherscan ↗
                  </a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
