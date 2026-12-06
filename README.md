# Elo · Urna Eletrônica Descentralizada (Votação On-Chain)

Aplicação web3 para criação e realização de votações na blockchain Ethereum. Um contrato inteligente em Solidity registra enquetes com prazo definido, permite um voto por carteira, contabiliza os votos automaticamente e exibe o resultado de forma pública e auditável, sem depender de uma autoridade central.

> **Cada voto fica registrado. A prova é pública.** Qualquer pessoa pode conferir um comprovante, recontar os votos de uma enquete e ler o código-fonte do contrato no Etherscan.

## Integrantes

- Bárbara Rocha de Albuquerque
- Gustavo Pereira Cordeiro

**Disciplina:** Blockchain e Web 3.0  
**Professor:** Leandro Melo de Sales

## Tecnologias

- **Contrato:** Solidity 0.8, Hardhat 3 (Ignition para deploy, Mocha + ethers para testes)
- **Rede:** Ethereum, rede de testes Sepolia (RPC via Alchemy no deploy)
- **Frontend:** Next.js 16 (App Router) + React 19, TypeScript, Tailwind CSS 4
- **Web3 no frontend:** wagmi 2, viem 2 e RainbowKit 2
- **Carteira:** MetaMask

## Funcionalidades

- **Criar enquete** com título, 2 a 10 opções e duração (minutos, horas ou dias)
- **Votar** com a carteira: um voto por carteira em cada enquete, com cédula, confirmação ("Revisei minha escolha") e comprovante
- **Resultados ao vivo** com barras de progresso, atualizados automaticamente
- **Encerramento automático** quando o prazo acaba (a cédula some e o resultado vira "final")
- **Conferir comprovante:** cole o código de uma transação e veja em qual bloco o voto (ou a criação da enquete) foi registrado
- **Votos na corrente:** em cada enquete, a lista de todos os votos registrados e a conferência "votos na corrente = votos apurados"
- **Minha carteira:** meus votos e minhas enquetes, cada um com link para o comprovante
- **Quem criou e quando** cada enquete, com avatar gerado a partir do endereço da carteira
- **Tratamento de erros:** rede errada (botão para trocar para a Sepolia), carteira desconectada, transação rejeitada, saldo insuficiente e erros do contrato traduzidos para português

## Telas

| Rota              | Tela                                                                           |
| ----------------- | ------------------------------------------------------------------------------ |
| `/`               | Início: apresentação, extrato do contrato, lista de enquetes e "Como funciona" |
| `/criar`          | Criar enquete                                                                  |
| `/enquete/[id]`   | Cédula de votação, comprovante, resultado e votos na corrente                  |
| `/conferir`       | Conferir comprovante (aceita `?codigo=0x...` na URL)                           |
| `/minha-carteira` | Votos e enquetes da carteira conectada                                         |

## Arquitetura

```
Frontend (Next.js) ──► Carteira (MetaMask) ──► Contrato Voting.sol (Sepolia)
        │                                            │
        └──────────── leituras públicas (RPC) ◄──────┘
```

- **Escritas** (criar enquete, votar) passam pela carteira, que assina a transação e paga o gas.
- **Leituras** (enquetes, resultados, histórico) são feitas direto na Sepolia, sem carteira e sem custo.
- O contrato emite os eventos `PollCreated` e `Voted`. O histórico de votos, o "Conferir comprovante", a "Minha carteira" e a data de criação das enquetes são montados a partir desses eventos.

### Contrato `Voting.sol`

| Função                                                         | O que faz                                                                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `createPoll(title, options, durationSeconds)`                  | Cria uma enquete (título não vazio, 2 a 10 opções, duração > 0)                                   |
| `vote(pollId, optionIndex)`                                    | Registra um voto (enquete existente, dentro do prazo, opção válida, carteira que ainda não votou) |
| `getResults(pollId)`                                           | Opções e contagem de votos de cada uma                                                            |
| `getPoll(pollId)`                                              | Título, opções, prazo, criador, total de votos e se está aberta                                   |
| `isOpen(pollId)` / `hasVoted(pollId, eleitor)` / `pollCount()` | Consultas auxiliares                                                                              |

Erros personalizados: `EmptyTitle`, `InvalidOptionsCount`, `EmptyOption`, `InvalidDuration`, `PollNotFound`, `PollClosed`, `InvalidOption`, `AlreadyVoted`.

### Estrutura de pastas

```
contracts-app/
  contracts/Voting.sol          contrato
  test/Voting.ts                14 testes automatizados
  ignition/modules/Voting.ts    módulo de deploy (Hardhat Ignition)
  ignition/deployments/         registro do deploy na Sepolia (endereço, ABI, bloco)
  scripts/export-abi.js         gera o arquivo do contrato para o frontend
frontend/
  src/app/                      páginas (rotas)
  src/components/               componentes (cédula, recibo, resultados, etc.)
  src/components/ui.tsx         peças do sistema de design (botões, avisos, carimbos)
  src/contracts/voting.ts       endereço, ABI e bloco do deploy (gerado, não editar)
  src/lib/                      leitura de enquetes e eventos, tradução de erros, config do wagmi
LICENSE                         licença MIT
```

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
| 10 | Criar o projeto React/Next.js e instalar wagmi, viem e RainbowKit | Feito |
| 11 | Implementar a conexão com a carteira (MetaMask) | Feito |
| 12 | Tela de listagem de enquetes (leitura do contrato) | Feito |
| 13 | Tela de votação com envio da transação e feedback (aguardando, confirmado, erro) | Feito |
| 14 | Tela de criação de enquete (título, opções, duração) | Feito |
| 15 | Tela de resultados com barras de progresso | Feito |
| 16 | Tratar erros (rede errada, carteira desconectada, transação rejeitada) | Feito |
| 17 | Ajustar layout e responsividade | Feito |
| 18 | Publicar o frontend na Vercel | Feito |

### Extras (sem alterar o contrato)

| Tarefa | Status |
|--------|--------|
| Sistema de design "Elo" (papel, tinta e carimbo) aplicado em todas as telas | Feito |
| Conferir comprovante | Feito |
| Histórico de votos e conferência da apuração em cada enquete | Feito |
| Página "Minha carteira" | Feito |
| Criador e data de criação das enquetes, avatar por endereço | Feito |

### Entrega

| # | Tarefa | Status |
|---|--------|--------|
| 19 | Atualizar o README (endereço do contrato, link do Etherscan, instruções finais) | Feito |

## Como rodar

### Pré-requisitos

- Node.js (LTS ou mais recente) e Git
- MetaMask com a rede Sepolia ativada ("Mostrar redes de teste")
- ETH de teste na Sepolia (faucet), para criar enquetes e votar

### Frontend (usar o contrato já publicado)

O endereço e a ABI do contrato já estão no repositório, então basta:

```bash
cd frontend
npm install
npm run dev
```

Abra http://localhost:3000 e conecte o MetaMask na rede Sepolia.

### Contrato (testar ou publicar um novo)

```bash
cd contracts-app
npm install
npx hardhat test                                                            # roda os 14 testes numa blockchain local
npx hardhat ignition deploy ignition/modules/Voting.ts --network sepolia --verify   # publica e verifica no Etherscan
npm run export-abi                                                          # atualiza frontend/src/contracts/voting.ts
```

> Publicar de novo cria um **contrato novo e vazio**, com outro endereço. Depois do deploy, rode `npm run export-abi` para o frontend passar a usar o contrato novo, e atualize a seção "Contrato publicado" abaixo.

### Variáveis de ambiente

**Contrato:** copie `contracts-app/.env.example` para `contracts-app/.env` (nunca suba para o Git) e preencha:

```
SEPOLIA_RPC_URL=      # URL da Sepolia no Alchemy/Infura
PRIVATE_KEY=          # chave privada de uma carteira SÓ DE TESTES (paga o deploy)
ETHERSCAN_API_KEY=    # para verificar o código no Etherscan
```

**Frontend (opcional):** crie `frontend/.env.local` se quiser trocar os padrões:

```
NEXT_PUBLIC_SEPOLIA_RPC_URL=            # RPC da Sepolia para leituras (padrão: RPC público)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=   # só necessário para conectar carteiras de celular via QR code
```

## Contrato publicado

- Rede: Sepolia (chainId 11155111)
- Endereço: `0xAe84c27d745a18ed1cb63cb5Fcf0E18fa34c6288`
- Etherscan (código verificado): https://sepolia.etherscan.io/address/0xAe84c27d745a18ed1cb63cb5Fcf0E18fa34c6288#code
- Bloco do deploy: 12225208
- Endereço, ABI e bloco para o frontend: `frontend/src/contracts/voting.ts`

## Limitações

- Um endereço não equivale a uma pessoa: quem tem várias carteiras pode votar várias vezes
- Os votos são públicos: qualquer pessoa vê na corrente em qual opção cada carteira votou
- Cada voto consome gas (por isso usamos a rede de testes)
- Não há data de início: a enquete aceita votos assim que é criada
- O histórico de votos depende de buscar eventos pelo RPC; provedores gratuitos podem limitar essa busca com o tempo (a contagem oficial, vinda do contrato, não é afetada)

## Melhorias futuras

- Lista de eleitores autorizados (whitelist)
- Votação ponderada por token ERC-20
- Commit-reveal para ocultar votos até o fim
- Nomes de exibição escolhidos pelo eleitor (contrato separado de registro de nomes) ou ENS
- Data de início da votação

## Licença

Projeto licenciado sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
