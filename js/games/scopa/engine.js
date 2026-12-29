import { createDeck, shuffle, removeCardById, otherPlayer } from "../../core/deck.js";

export function cardValue(card) {
  const value = Number(card.rankId);
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    throw new Error("Valore della carta non valido: " + card.rankId);
  }
  return value;
}

export function getCaptureOptions(playedCard, tableCards) {
  const value = cardValue(playedCard);
  const exactMatches = tableCards.filter(card => cardValue(card) === value);

  if (exactMatches.length) {
    return exactMatches.map(card => [card.id]);
  }

  const options = [];

  function search(start, sum, selected) {
    if (sum === value) {
      options.push([...selected]);
      return;
    }
    if (sum > value) return;

    for (let i = start; i < tableCards.length; i++) {
      const card = tableCards[i];
      const next = sum + cardValue(card);
      if (next > value) continue;
      selected.push(card.id);
      search(i + 1, next, selected);
      selected.pop();
    }
  }

  search(0, 0, []);
  return options;
}

function sameSelection(first, second) {
  if (first.length !== second.length) return false;
  const a = [...first].sort();
  const b = [...second].sort();
  return a.every((id, index) => id === b[index]);
}

export function getPrimieraValue(card) {
  const values = {
    "1": 16, "2": 12, "3": 13, "4": 14, "5": 15,
    "6": 18, "7": 21, "8": 10, "9": 10, "10": 10
  };
  return values[card.rankId] ?? 0;
}

export function calculateRoundScore(game) {
  const result = {};

  for (const player of ["player", "computer"]) {
    const cards = game.captured[player];
    const denari = cards.filter(card => card.suitId === "d");
    const settebello = cards.some(card => card.rankId === "7" && card.suitId === "d");
    const primieraBySuit = new Map();

    for (const card of cards) {
      const value = getPrimieraValue(card);
      primieraBySuit.set(card.suitId, Math.max(primieraBySuit.get(card.suitId) || 0, value));
    }

    result[player] = {
      scope: game.scope[player],
      cards: cards.length,
      denari: denari.length,
      settebello,
      primiera: [...primieraBySuit.values()].reduce((sum, value) => sum + value, 0),
      points: game.scope[player]
    };
  }

  const p = result.player;
  const c = result.computer;
  if (p.cards > c.cards) p.points++;
  else if (c.cards > p.cards) c.points++;

  if (p.denari > c.denari) p.points++;
  else if (c.denari > p.denari) c.points++;

  if (p.settebello) p.points++;
  else if (c.settebello) c.points++;

  if (p.primiera > c.primiera) p.points++;
  else if (c.primiera > p.primiera) c.points++;

  return result;
}

function dealHands(game) {
  game.playerHand = game.stock.splice(0, 3);
  game.computerHand = game.stock.splice(0, 3);
}

function finishRound(game) {
  if (game.table.length) {
    const collector = game.lastCapturePlayer || game.lastPlayer || game.startingPlayer;
    game.captured[collector].push(...game.table);
    game.table = [];
  }

  const score = calculateRoundScore(game);
  game.playerScore += score.player.points;
  game.computerScore += score.computer.points;
  game.roundHistory.push(score);
  game.lastRoundScore = score;

  const reachedTarget = Math.max(game.playerScore, game.computerScore) >= game.targetScore;
  const tied = game.playerScore === game.computerScore;

  if (game.stock.length === 0 || (reachedTarget && !tied)) {
    game.finished = true;
    game.winner = game.playerScore === game.computerScore
      ? "draw"
      : game.playerScore > game.computerScore ? "player" : "computer";
    return;
  }

  game.round++;
  game.scope = { player: 0, computer: 0 };
  game.lastCapturePlayer = null;
  game.lastPlayer = null;
  game.startingPlayer = otherPlayer(game.startingPlayer);
  game.currentTurn = game.startingPlayer;
  dealHands(game);
}

export function createGame(deckDefinition, random = Math.random, targetScore = 11) {
  const stock = shuffle(createDeck(deckDefinition), random);
  const table = stock.splice(0, 4);
  const playerHand = stock.splice(0, 3);
  const computerHand = stock.splice(0, 3);

  return {
    stock,
    table,
    playerHand,
    computerHand,
    captured: { player: [], computer: [] },
    scope: { player: 0, computer: 0 },
    scopeTotal: { player: 0, computer: 0 },
    playerScore: 0,
    computerScore: 0,
    targetScore,
    round: 1,
    roundHistory: [],
    lastRoundScore: null,
    lastCapturePlayer: null,
    lastPlayer: null,
    startingPlayer: "player",
    currentTurn: "player",
    finished: false,
    winner: null
  };
}

export function playCard(game, player, cardId, selectedCaptureIds = []) {
  if (game.finished) throw new Error("La partita è già terminata.");
  if (game.currentTurn !== player) throw new Error("Non è il turno di questo giocatore.");

  const hand = game[player + "Hand"];
  const card = removeCardById(hand, cardId);
  const options = getCaptureOptions(card, game.table);
  const selected = [...selectedCaptureIds];

  if (options.length && !options.some(option => sameSelection(option, selected))) {
    hand.push(card);
    throw new Error("La presa selezionata non è valida.");
  }
  if (!options.length && selected.length) {
    hand.push(card);
    throw new Error("Non ci sono carte da prendere con questa carta.");
  }

  let madeScopa = false;
  if (options.length) {
    const capturedIds = new Set(selected);
    const capturedCards = game.table.filter(tableCard => capturedIds.has(tableCard.id));
    game.table = game.table.filter(tableCard => !capturedIds.has(tableCard.id));
    game.captured[player].push(card, ...capturedCards);
    game.lastCapturePlayer = player;

    const finalMove = game.stock.length === 0 &&
      game.playerHand.length === 0 && game.computerHand.length === 0;

    if (game.table.length === 0 && !finalMove) {
      game.scope[player]++;
      game.scopeTotal[player]++;
      madeScopa = true;
    }
  } else {
    game.table.push(card);
  }

  game.lastPlayer = player;
  game.currentTurn = otherPlayer(player);

  let roundCompleted = false;
  if (game.playerHand.length === 0 && game.computerHand.length === 0) {
    roundCompleted = true;
    finishRound(game);
  }

  return {
    card,
    captured: options.length > 0,
    scopa: madeScopa,
    roundCompleted,
    finished: game.finished
  };
}
