"use client";

import { useAccount } from "wagmi";
import AddressAvatar from "@/components/AddressAvatar";
import { etherscanTxUrl } from "@/components/TxLink";
import { formatDeadline, shortAddress as short } from "@/contracts/config";
import type { PollCreation } from "@/lib/usePollCreation";

// "Criada por [avatar] 0xb5…3c54 (você) em 27/11/2026, 18:00"
// creator vem do contrato (sempre disponível); creation vem do evento (pode demorar ou faltar).
export default function CreatorLine({
  creator,
  creation,
  withLink = false,
}: {
  creator: `0x${string}`;
  creation?: PollCreation;
  withLink?: boolean;
}) {
  const { address } = useAccount();
  const isMe = address?.toLowerCase() === creator.toLowerCase();

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[13px] text-tinta-suave">
      <span>Criada por</span>
      <span className="inline-flex items-center gap-1.5 text-tinta" title={creator}>
        <AddressAvatar address={creator} size={20} />
        {short(creator)}
        {isMe && <span className="text-carimbo">(você)</span>}
      </span>
      {creation && creation.createdAt > BigInt(0) && (
        <span>
          em{" "}
          {withLink ? (
            <a
              href={etherscanTxUrl(creation.txHash)}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              {formatDeadline(creation.createdAt)} ↗
            </a>
          ) : (
            formatDeadline(creation.createdAt)
          )}
        </span>
      )}
    </p>
  );
}
