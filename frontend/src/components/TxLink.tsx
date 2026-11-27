import { linkMono } from "@/components/ui";

export function etherscanTxUrl(hash: string) {
  return `https://sepolia.etherscan.io/tx/${hash}`;
}

// Link para ver uma transação no Etherscan (o "comprovante" público).
export default function TxLink({ hash, label = "Ver na corrente (Etherscan)" }: { hash?: `0x${string}`; label?: string }) {
  if (!hash) return null;
  return (
    <a href={etherscanTxUrl(hash)} target="_blank" rel="noopener noreferrer" className={linkMono}>
      {label} ↗
    </a>
  );
}
