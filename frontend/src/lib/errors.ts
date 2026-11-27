import {
  BaseError,
  ContractFunctionRevertedError,
  InsufficientFundsError,
  UserRejectedRequestError,
} from "viem";

// Mensagens em português para os erros personalizados do Voting.sol.
const CONTRACT_ERRORS: Record<string, string> = {
  AlreadyVoted: "Esta carteira já votou nesta enquete.",
  PollClosed: "Esta enquete já foi encerrada e não aceita mais votos.",
  PollNotFound: "Enquete não encontrada.",
  InvalidOption: "Opção inválida.",
  EmptyTitle: "Informe um título.",
  InvalidOptionsCount: "A enquete precisa ter de 2 a 10 opções.",
  EmptyOption: "Nenhuma opção pode ficar vazia.",
  InvalidDuration: "A duração precisa ser maior que zero.",
};

// Converte qualquer erro de transação numa mensagem clara para o usuário.
export function getErrorMessage(error: unknown): string {
  if (error instanceof BaseError) {
    // O viem "embrulha" erros dentro de outros; walk() procura a causa real.
    if (error.walk((e) => e instanceof UserRejectedRequestError)) {
      return "Você cancelou a transação no MetaMask.";
    }

    if (error.walk((e) => e instanceof InsufficientFundsError)) {
      return "Saldo insuficiente para pagar a taxa (gas). Pegue ETH de teste num faucet da Sepolia.";
    }

    const revert = error.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      const name = revert.data?.errorName;
      if (name && CONTRACT_ERRORS[name]) return CONTRACT_ERRORS[name];
      return "O contrato recusou a transação.";
    }

    if (error.walk((e) => e instanceof Error && e.name.includes("ChainMismatch"))) {
      return "Sua carteira está na rede errada. Troque para a rede Sepolia.";
    }

    return error.shortMessage;
  }

  return "Algo deu errado. Tente novamente.";
}
