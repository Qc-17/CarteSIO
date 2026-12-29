const CARD_VALUES = {
  "1": { points: 11, strength: 10 },
  "2": { points: 0, strength: 1 },
  "3": { points: 10, strength: 9 },
  "4": { points: 0, strength: 2 },
  "5": { points: 0, strength: 3 },
  "6": { points: 0, strength: 4 },
  "7": { points: 0, strength: 5 },
  "8": { points: 2, strength: 6 },
  "9": { points: 3, strength: 7 },
  "10": { points: 4, strength: 8 }
};

export function createDeck(deckDefinition) {
  const cards = [];
  for (const suit of deckDefinition.cards.suits) {
    for (const rank of deckDefinition.cards.ranks) {
      const value = CARD_VALUES[rank.id];
      if (!value) throw new Error("Valore non definito per il rango " + rank.id);
      cards.push({
        id: rank.id + suit.id,
        rankId: rank.id,
        rank: rank.label,
        suitId: suit.id,
        suit: suit.label,
        points: value.points,
        strength: value.strength
      });
    }
  }
  return cards;
}

function shuffle(cards, random = Math.random) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function beats(first, second, trumpSuit, leadSuit) {
  if (first.suitId === second.suitId) return first.strength > second.strength;
  if (first.suitId === trumpSuit) return true;
  if (second.suitId === trumpSuit) return false;
  return first.suitId === leadSuit;
}

export function weakestCard(hand, trumpSuit) {
  return [...hand].sort((a, b) => {
    const aTrump = a.suitId === trumpSuit ? 1 : 0;
    const bTrump = b.suitId === trumpSuit ? 1 : 0;
    return aTrump - bTrump || a.strength - b.strength;
  })[0];
}

export function chooseComputerCard(hand, opponentCard, trumpSuit, leadSuit) {
  if (!opponentCard) return weakestCard(hand, trumpSuit);

  const winningCards = hand.filter(card => beats(card, opponentCard, trumpSuit, leadSuit));
  if (winningCards.length) {
    return winningCards.reduce((best, card) => {
      if (card.points > best.points) return card;
      if (card.points === best.points && card.strength < best.strength) return card;
      return best;
    });
  }
  return weakestCard(hand, trumpSuit);
}

export function createGame(deckDefinition, random = Math.random) {
  const shuffled = shuffle(createDeck(deckDefinition), random);
  const trumpCard = shuffled.pop();
  const stock = shuffled;
  const playerHand = stock.splice(0, 3);
  const computerHand = stock.splice(0, 3);

  return {
    playerHand,
    computerHand,
    stock,
    trumpCard,
    trumpAvailable: true,
    trumpSuit: trumpCard.suitId,
    playerScore: 0,
    computerScore: 0,
    playerTricks: 0,
    computerTricks: 0,
    currentTurn: "player",
    table: { playerCard: null, computerCard: null, leadPlayer: null },
    lastTrick: "",
    finished: false
  };
}

export function removeCard(hand, cardId) {
  const index = hand.findIndex(card => card.id === cardId);
  if (index < 0) throw new Error("Carta non presente nella mano.");
  return hand.splice(index, 1)[0];
}

export function drawCard(game, player) {
  let card = null;
  if (game.stock.length) {
    card = game.stock.shift();
  } else if (game.trumpAvailable) {
    card = game.trumpCard;
    game.trumpAvailable = false;
  }
  if (card) game[player === "player" ? "playerHand" : "computerHand"].push(card);
  return card;
}

export function resolveTrick(game) {
  const { playerCard, computerCard, leadPlayer } = game.table;
  if (!playerCard || !computerCard) throw new Error("La mano non è completa.");

  const leadCard = leadPlayer === "player" ? playerCard : computerCard;
  const playerWon = beats(playerCard, computerCard, game.trumpSuit, leadCard.suitId);
  const winner = playerWon ? "player" : "computer";
  const points = playerCard.points + computerCard.points;

  if (playerWon) {
    game.playerScore += points;
    game.playerTricks++;
  } else {
    game.computerScore += points;
    game.computerTricks++;
  }

  game.lastTrick = (playerWon ? "Hai vinto" : "Il computer ha vinto") +
    " la mano · " + points + (points === 1 ? " punto" : " punti") + ".";
  drawCard(game, winner);
  drawCard(game, winner === "player" ? "computer" : "player");

  game.table = { playerCard: null, computerCard: null, leadPlayer: null };
  game.currentTurn = winner;
  game.finished = game.playerHand.length === 0 && game.computerHand.length === 0;
  return { winner, points, finished: game.finished };
}
