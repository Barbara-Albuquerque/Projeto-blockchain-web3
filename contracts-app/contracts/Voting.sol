// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Urna Eletrônica Descentralizada
/// @notice Cria enquetes com prazo, permite um voto por carteira e expõe o resultado publicamente.
contract Voting {
    struct Poll {
        string title;
        string[] options;
        uint256 deadline; // timestamp (em segundos) em que a votação encerra
        address creator;
        uint256 totalVotes;
    }

    uint256 public constant MIN_OPTIONS = 2;
    uint256 public constant MAX_OPTIONS = 10;

    /// @notice Quantidade de enquetes criadas. Os IDs vão de 0 a pollCount - 1.
    uint256 public pollCount;

    mapping(uint256 => Poll) private polls;
    /// @dev pollId => índice da opção => quantidade de votos
    mapping(uint256 => mapping(uint256 => uint256)) private voteCounts;
    /// @dev pollId => eleitor => já votou?
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event PollCreated(uint256 indexed pollId, address indexed creator, string title, uint256 deadline);
    event Voted(uint256 indexed pollId, address indexed voter, uint256 optionIndex);

    error EmptyTitle();
    error InvalidOptionsCount(uint256 given);
    error EmptyOption(uint256 index);
    error InvalidDuration();
    error PollNotFound(uint256 pollId);
    error PollClosed(uint256 pollId);
    error InvalidOption(uint256 optionIndex);
    error AlreadyVoted(uint256 pollId, address voter);

    modifier pollExists(uint256 pollId) {
        if (pollId >= pollCount) revert PollNotFound(pollId);
        _;
    }

    /// @notice Cria uma nova enquete.
    /// @param title Título da enquete.
    /// @param options Lista de opções (entre MIN_OPTIONS e MAX_OPTIONS).
    /// @param durationSeconds Duração da votação, em segundos, a partir de agora.
    /// @return pollId ID da enquete criada.
    function createPoll(string calldata title, string[] calldata options, uint256 durationSeconds)
        external
        returns (uint256 pollId)
    {
        if (bytes(title).length == 0) revert EmptyTitle();
        if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS) {
            revert InvalidOptionsCount(options.length);
        }
        if (durationSeconds == 0) revert InvalidDuration();

        pollId = pollCount++;
        Poll storage p = polls[pollId];
        p.title = title;
        p.deadline = block.timestamp + durationSeconds;
        p.creator = msg.sender;

        for (uint256 i = 0; i < options.length; i++) {
            if (bytes(options[i]).length == 0) revert EmptyOption(i);
            p.options.push(options[i]);
        }

        emit PollCreated(pollId, msg.sender, title, p.deadline);
    }

    /// @notice Registra o voto da carteira chamadora em uma opção.
    function vote(uint256 pollId, uint256 optionIndex) external pollExists(pollId) {
        Poll storage p = polls[pollId];
        if (block.timestamp >= p.deadline) revert PollClosed(pollId);
        if (optionIndex >= p.options.length) revert InvalidOption(optionIndex);
        if (hasVoted[pollId][msg.sender]) revert AlreadyVoted(pollId, msg.sender);

        hasVoted[pollId][msg.sender] = true;
        voteCounts[pollId][optionIndex]++;
        p.totalVotes++;

        emit Voted(pollId, msg.sender, optionIndex);
    }

    /// @notice Retorna as opções e a contagem de votos de cada uma.
    function getResults(uint256 pollId)
        external
        view
        pollExists(pollId)
        returns (string[] memory options, uint256[] memory counts)
    {
        Poll storage p = polls[pollId];
        options = p.options;
        counts = new uint256[](p.options.length);
        for (uint256 i = 0; i < p.options.length; i++) {
            counts[i] = voteCounts[pollId][i];
        }
    }

    /// @notice Retorna os dados gerais de uma enquete.
    function getPoll(uint256 pollId)
        external
        view
        pollExists(pollId)
        returns (
            string memory title,
            string[] memory options,
            uint256 deadline,
            address creator,
            uint256 totalVotes,
            bool open
        )
    {
        Poll storage p = polls[pollId];
        return (p.title, p.options, p.deadline, p.creator, p.totalVotes, block.timestamp < p.deadline);
    }

    /// @notice Indica se a enquete ainda aceita votos (encerramento automático por prazo).
    function isOpen(uint256 pollId) external view pollExists(pollId) returns (bool) {
        return block.timestamp < polls[pollId].deadline;
    }
}
