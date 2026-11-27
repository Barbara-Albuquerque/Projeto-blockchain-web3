# Urna Eletrônica Descentralizada (Votação On-Chain)

Aplicação web3 para criação e realização de votações na blockchain Ethereum. Um contrato inteligente em Solidity registra enquetes com prazo definido, permite um voto por carteira, contabiliza os votos automaticamente e exibe o resultado de forma pública e auditável, sem depender de uma autoridade central.

## Integrantes

- Bárbara Rocha de Albuquerque
- Gustavo Pereira Cordeiro

**Disciplina:** Blockchain e Web 3.0  
**Professor:** Leandro Melo de Sales

## Tecnologias

- Solidity e Hardhat (contrato e testes)
- Ethereum, rede de testes Sepolia
- React/Next.js, wagmi, viem e RainbowKit (frontend)
- MetaMask (carteira)

## Funcionalidades

- Criar enquete com título, opções e duração
- Votar (um voto por carteira)
- Visualizar resultados
- Encerramento automático por prazo

## Arquitetura

Frontend (React) → Carteira (MetaMask) → Contrato `Voting.sol` (Sepolia)

## Tarefas

### Contrato (Solidity)

| # | Tarefa | Status |
|---|--------|--------|
| 1 | Instalar Node.js, Git, Hardhat e MetaMask | Feito |
| 2 | Criar conta no Alchemy/Infura e obter ETH de teste (faucet Sepolia) | Feito |
| 3 | Criar estrutura de pastas (`contracts-app` e `frontend`) e `.gitignore` | Feito |
| 4 | Escrever o contrato `Voting.sol` (struct `Poll`, mappings, `createPoll`, `vote`, `getResults`) | Feito |
| 5 | Adicionar validações (enquete existente, prazo, opção válida, voto único) e eventos `PollCreated` e `Voted` | Feito |
| 6 | Escrever testes automatizados (voto duplo, enquete encerrada, opção inválida, contagem correta) | Feito |
| 7 | Escrever o script de deploy | Feito |
| 8 | Publicar o contrato na Sepolia e verificar no Etherscan | Feito |
| 9 | Guardar endereço e ABI do contrato para o frontend | Feito |

### Frontend

| # | Tarefa | Status |
|---|--------|--------|
| 10 | Criar o projeto React/Next.js e instalar wagmi, viem e RainbowKit | A fazer |
| 11 | Implementar a conexão com a carteira (MetaMask) | A fazer |
| 12 | Tela de listagem de enquetes (leitura do contrato) | A fazer |
| 13 | Tela de votação com envio da transação e feedback (aguardando, confirmado, erro) | A fazer |
| 14 | Tela de criação de enquete (título, opções, duração) | A fazer |
| 15 | Tela de resultados com barras de progresso | A fazer |
| 16 | Tratar erros (rede errada, carteira desconectada, transação rejeitada) | A fazer |
| 17 | Ajustar layout e responsividade | A fazer |
| 18 | Publicar o frontend na Vercel | A fazer |

### Entrega

| # | Tarefa | Status |
|---|--------|--------|
| 19 | Atualizar o README (endereço do contrato, link do Etherscan, instruções finais) | A fazer |
| 20 | Preparar slides (problema, arquitetura, comparação com a urna tradicional, limitações) | A fazer |
| 21 | Montar o roteiro da demo ao vivo (criar enquete, votar de dois dispositivos, mostrar transação no Etherscan) | A fazer |
| 22 | Ensaiar a apresentação e gravar vídeo de backup da demo | A fazer |

## Como rodar

> Será atualizado conforme o projeto avançar.

### Pré-requisitos

- Node.js (LTS), Git e MetaMask
- ETH de teste na Sepolia

### Contrato

```bash
cd contracts-app
npm install
npx hardhat test
npx hardhat ignition deploy ignition/modules/Voting.ts --network sepolia --verify
npm run export-abi   # gera exports/voting.ts (endereço + ABI) para o frontend
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Variáveis de ambiente

Copie `contracts-app/.env.example` para `contracts-app/.env` (nunca suba para o Git) e preencha:

```
SEPOLIA_RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

## Contrato publicado

- Rede: Sepolia (chainId 11155111)
- Endereço: `0xAe84c27d745a18ed1cb63cb5Fcf0E18fa34c6288`
- Etherscan: https://sepolia.etherscan.io/address/0xAe84c27d745a18ed1cb63cb5Fcf0E18fa34c6288#code
- Endereço e ABI para o frontend: `contracts-app/exports/voting.ts`

## Limitações

- Um endereço não equivale a uma pessoa
- Votos são públicos
- Cada voto consome gas (por isso usamos a testnet)

## Melhorias futuras

- Lista de eleitores autorizados (whitelist)
- Votação ponderada por token ERC-20
- Commit-reveal para ocultar votos até o fim
