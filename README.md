# Urna Eletrônica Descentralizada (Votação On-Chain)

Aplicação web3 para criação e realização de votações na blockchain Ethereum. Um contrato inteligente em Solidity registra enquetes com prazo definido, permite um voto por carteira, contabiliza os votos automaticamente e exibe o resultado de forma pública e auditável, sem depender de uma autoridade central.

## Integrantes

- Nome 1
- Nome 2
- Nome 3

**Disciplina:** ...
**Professor:** ...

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

> Prazo total: 7 dias. Preencher a coluna **Responsável** e atualizar o **Status** (`A fazer`, `Fazendo` ou `Feito`) conforme o andamento.

### Contrato (Solidity)

| # | Tarefa | Dia | Responsável | Status |
|---|--------|-----|-------------|--------|
| 1 | Instalar Node.js, Git, Hardhat e MetaMask | 1 | | A fazer |
| 2 | Criar conta no Alchemy/Infura e obter ETH de teste (faucet Sepolia) | 1 | | A fazer |
| 3 | Criar estrutura de pastas (`contracts-app` e `frontend`) e `.gitignore` | 1 | | A fazer |
| 4 | Escrever o contrato `Voting.sol` (struct `Poll`, mappings, `createPoll`, `vote`, `getResults`) | 1 | | A fazer |
| 5 | Adicionar validações (enquete existente, prazo, opção válida, voto único) e eventos `PollCreated` e `Voted` | 1 | | A fazer |
| 6 | Escrever testes automatizados (voto duplo, enquete encerrada, opção inválida, contagem correta) | 2 | | A fazer |
| 7 | Escrever o script de deploy | 3 | | A fazer |
| 8 | Publicar o contrato na Sepolia e verificar no Etherscan | 3 | | A fazer |
| 9 | Guardar endereço e ABI do contrato para o frontend | 3 | | A fazer |

### Frontend

| # | Tarefa | Dia | Responsável | Status |
|---|--------|-----|-------------|--------|
| 10 | Criar o projeto React/Next.js e instalar wagmi, viem e RainbowKit | 3 | | A fazer |
| 11 | Implementar a conexão com a carteira (MetaMask) | 3 | | A fazer |
| 12 | Tela de listagem de enquetes (leitura do contrato) | 4 | | A fazer |
| 13 | Tela de votação com envio da transação e feedback (aguardando, confirmado, erro) | 4 | | A fazer |
| 14 | Tela de criação de enquete (título, opções, duração) | 5 | | A fazer |
| 15 | Tela de resultados com barras de progresso | 5 | | A fazer |
| 16 | Tratar erros (rede errada, carteira desconectada, transação rejeitada) | 6 | | A fazer |
| 17 | Ajustar layout e responsividade | 6 | | A fazer |
| 18 | Publicar o frontend na Vercel | 6 | | A fazer |

### Entrega

| # | Tarefa | Dia | Responsável | Status |
|---|--------|-----|-------------|--------|
| 19 | Atualizar o README (endereço do contrato, link do Etherscan, instruções finais) | 6 | | A fazer |
| 20 | Preparar slides (problema, arquitetura, comparação com a urna tradicional, limitações) | 7 | | A fazer |
| 21 | Montar o roteiro da demo ao vivo (criar enquete, votar de dois dispositivos, mostrar transação no Etherscan) | 7 | | A fazer |
| 22 | Ensaiar a apresentação e gravar vídeo de backup da demo | 7 | | A fazer |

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
npx hardhat run scripts/deploy.ts --network sepolia
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Variáveis de ambiente

Crie um arquivo `.env` (nunca suba para o Git) com:

```
SEPOLIA_RPC_URL=
PRIVATE_KEY=
```

## Contrato publicado

- Endereço: `0x...` (preencher após o deploy)
- Etherscan: link

## Limitações

- Um endereço não equivale a uma pessoa
- Votos são públicos
- Cada voto consome gas (por isso usamos a testnet)

## Melhorias futuras

- Lista de eleitores autorizados (whitelist)
- Votação ponderada por token ERC-20
- Commit-reveal para ocultar votos até o fim
