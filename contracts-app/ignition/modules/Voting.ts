import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

// Módulo de deploy do contrato Voting.
// O Hardhat Ignition lê este arquivo, publica o contrato e guarda o endereço
// em ignition/deployments/<rede>/deployed_addresses.json.
export default buildModule("VotingModule", (m) => {
  // O construtor do Voting não recebe parâmetros, então basta o nome do contrato.
  const voting = m.contract("Voting");

  return { voting };
});
