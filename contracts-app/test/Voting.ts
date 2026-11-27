import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

const ONE_HOUR = 60 * 60;
const OPTIONS = ["Sim", "Não", "Abstenção"];

async function deployWithPoll() {
  const [creator, alice, bob, carol] = await ethers.getSigners();
  const voting = await ethers.deployContract("Voting");
  await voting.createPoll("Aprovar o projeto?", OPTIONS, ONE_HOUR);
  return { voting, creator, alice, bob, carol };
}

describe("Voting", function () {
  describe("createPoll", function () {
    it("cria a enquete com título, opções, prazo e criador", async function () {
      const [creator] = await ethers.getSigners();
      const voting = await ethers.deployContract("Voting");

      const tx = voting.createPoll("Aprovar o projeto?", OPTIONS, ONE_HOUR);
      await expect(tx).to.emit(voting, "PollCreated");

      expect(await voting.pollCount()).to.equal(1n);
      const [title, options, deadline, pollCreator, totalVotes, open] = await voting.getPoll(0);
      const now = BigInt(await networkHelpers.time.latest());
      expect(title).to.equal("Aprovar o projeto?");
      expect(options).to.deep.equal(OPTIONS);
      expect(deadline).to.equal(now + BigInt(ONE_HOUR));
      expect(pollCreator).to.equal(creator.address);
      expect(totalVotes).to.equal(0n);
      expect(open).to.equal(true);
    });

    it("rejeita título vazio", async function () {
      const voting = await ethers.deployContract("Voting");
      await expect(voting.createPoll("", OPTIONS, ONE_HOUR)).to.be.revertedWithCustomError(voting, "EmptyTitle");
    });

    it("rejeita menos de 2 opções e mais de 10", async function () {
      const voting = await ethers.deployContract("Voting");
      await expect(voting.createPoll("T", ["Única"], ONE_HOUR))
        .to.be.revertedWithCustomError(voting, "InvalidOptionsCount")
        .withArgs(1n);
      const eleven = Array.from({ length: 11 }, (_, i) => `Opção ${i}`);
      await expect(voting.createPoll("T", eleven, ONE_HOUR))
        .to.be.revertedWithCustomError(voting, "InvalidOptionsCount")
        .withArgs(11n);
    });

    it("rejeita opção vazia", async function () {
      const voting = await ethers.deployContract("Voting");
      await expect(voting.createPoll("T", ["A", ""], ONE_HOUR))
        .to.be.revertedWithCustomError(voting, "EmptyOption")
        .withArgs(1n);
    });

    it("rejeita duração zero", async function () {
      const voting = await ethers.deployContract("Voting");
      await expect(voting.createPoll("T", OPTIONS, 0)).to.be.revertedWithCustomError(voting, "InvalidDuration");
    });
  });

  describe("vote", function () {
    it("registra o voto e emite o evento Voted", async function () {
      const { voting, alice } = await deployWithPoll();
      await expect(voting.connect(alice).vote(0, 1))
        .to.emit(voting, "Voted")
        .withArgs(0n, alice.address, 1n);
      expect(await voting.hasVoted(0, alice.address)).to.equal(true);
    });

    it("impede voto duplo da mesma carteira", async function () {
      const { voting, alice } = await deployWithPoll();
      await voting.connect(alice).vote(0, 0);
      await expect(voting.connect(alice).vote(0, 1))
        .to.be.revertedWithCustomError(voting, "AlreadyVoted")
        .withArgs(0n, alice.address);
    });

    it("impede voto em enquete encerrada", async function () {
      const { voting, alice } = await deployWithPoll();
      await networkHelpers.time.increase(ONE_HOUR);
      expect(await voting.isOpen(0)).to.equal(false);
      await expect(voting.connect(alice).vote(0, 0))
        .to.be.revertedWithCustomError(voting, "PollClosed")
        .withArgs(0n);
    });

    it("impede voto em opção inválida", async function () {
      const { voting, alice } = await deployWithPoll();
      await expect(voting.connect(alice).vote(0, OPTIONS.length))
        .to.be.revertedWithCustomError(voting, "InvalidOption")
        .withArgs(BigInt(OPTIONS.length));
    });

    it("impede voto em enquete inexistente", async function () {
      const { voting, alice } = await deployWithPoll();
      await expect(voting.connect(alice).vote(99, 0))
        .to.be.revertedWithCustomError(voting, "PollNotFound")
        .withArgs(99n);
    });

    it("permite a mesma carteira votar em enquetes diferentes", async function () {
      const { voting, alice } = await deployWithPoll();
      await voting.createPoll("Segunda enquete", ["A", "B"], ONE_HOUR);
      await voting.connect(alice).vote(0, 0);
      await expect(voting.connect(alice).vote(1, 1)).to.emit(voting, "Voted");
    });
  });

  describe("getResults", function () {
    it("contabiliza os votos corretamente", async function () {
      const { voting, creator, alice, bob, carol } = await deployWithPoll();
      await voting.connect(creator).vote(0, 0);
      await voting.connect(alice).vote(0, 0);
      await voting.connect(bob).vote(0, 2);
      await voting.connect(carol).vote(0, 0);

      const [options, counts] = await voting.getResults(0);
      expect(options).to.deep.equal(OPTIONS);
      expect(counts).to.deep.equal([3n, 0n, 1n]);

      const [, , , , totalVotes] = await voting.getPoll(0);
      expect(totalVotes).to.equal(4n);
    });

    it("continua mostrando o resultado após o encerramento", async function () {
      const { voting, alice } = await deployWithPoll();
      await voting.connect(alice).vote(0, 1);
      await networkHelpers.time.increase(ONE_HOUR);
      const [, counts] = await voting.getResults(0);
      expect(counts).to.deep.equal([0n, 1n, 0n]);
    });

    it("reverte para enquete inexistente", async function () {
      const voting = await ethers.deployContract("Voting");
      await expect(voting.getResults(0)).to.be.revertedWithCustomError(voting, "PollNotFound");
    });
  });
});
