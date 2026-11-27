// Gera frontend/src/contracts/voting.ts com o endereço e a ABI do contrato publicado,
// prontos para o frontend importar (wagmi/viem).
// Uso: npm run export-abi   (rodar de novo sempre que fizer um novo deploy)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const CHAIN_ID = 11155111; // Sepolia
const dir = `ignition/deployments/chain-${CHAIN_ID}`;

const addresses = JSON.parse(readFileSync(`${dir}/deployed_addresses.json`, "utf8"));
const artifact = JSON.parse(readFileSync(`${dir}/artifacts/VotingModule#Voting.json`, "utf8"));
const address = addresses["VotingModule#Voting"];

// Bloco em que o contrato foi publicado (lido do diário do Ignition).
// O frontend busca eventos a partir dele, em vez de varrer a corrente inteira.
const deployBlock = readFileSync(`${dir}/journal.jsonl`, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line))
  .find((entry) => entry.type === "TRANSACTION_CONFIRM" && entry.receipt?.contractAddress === address)
  ?.receipt.blockNumber;

if (deployBlock === undefined) throw new Error("Bloco do deploy não encontrado no journal.jsonl");

const content = `// Arquivo gerado por scripts/export-abi.js. Não edite à mão.
// Rede: Sepolia (chainId ${CHAIN_ID})

export const VOTING_CHAIN_ID = ${CHAIN_ID};

export const VOTING_ADDRESS = "${address}" as const;

// Bloco em que o contrato foi publicado (ponto de partida para buscar eventos).
export const VOTING_DEPLOY_BLOCK = BigInt(${deployBlock});

export const VOTING_ABI = ${JSON.stringify(artifact.abi, null, 2)} as const;
`;

const outDir = "../frontend/src/contracts";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/voting.ts`, content);
console.log(`frontend/src/contracts/voting.ts gerado (endereço ${address}, ${artifact.abi.length} itens na ABI)`);
