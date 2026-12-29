import {
  createGame, chooseComputerCard, removeCard, resolveTrick
} from "./briscola-engine.js";

const elements = {
  playerHand: document.getElementById("player-hand"),
  computerHand: document.getElementById("computer-hand"),
  playerPlayed: document.getElementById("player-played"),
  computerPlayed: document.getElementById("computer-played"),
  trumpCard: document.getElementById("trump-card"),
  stockCount: document.getElementById("stock-count"),
  playerCount: document.getElementById("player-hand-count"),
  computerCount: document.getElementById("computer-hand-count"),
  playerScore: document.getElementById("player-score"),
  computerScore: document.getElementById("computer-score"),
  status: document.getElementById("status-message"),
  lastTrick: document.getElementById("last-trick"),
  newGame: document.getElementById("new-game")
};

let deckDefinition;
let game;
let busy = false;
let cardImage;

function imageUrl(card) {
  const image = deckDefinition.cards.image;
  const filename = image.filePattern
    .replaceAll("{rank}", encodeURIComponent(card.rankId))
    .replaceAll("{suit}", encodeURIComponent(card.suitId));
  return image.baseUrl.replace(/\/$/, "") + "/" + filename;
}

function makeFace(card, className = "") {
  const image = document.createElement("img");
  image.className = className;
  image.src = imageUrl(card);
  image.alt = card.rank + " di " + card.suit;
  image.draggable = false;
  image.addEventListener("error", () => {
    const fallback = document.createElement("span");
    fallback.className = "card-fallback";
    fallback.textContent = card.rank + " · " + card.suit;
    image.replaceWith(fallback);
  }, { once: true });
  return image;
}

function cardBack() {
  const back = document.createElement("span");
  back.className = "card-back";
  back.setAttribute("aria-hidden", "true");
  return back;
}

function cardCountLabel(amount) {
  return amount + (amount === 1 ? " carta" : " carte");
}

function setStatus(message) {
  elements.status.textContent = message;
}

function renderPlayed(target, card) {
  target.replaceChildren();
  target.classList.toggle("empty-slot", !card);
  if (card) target.append(makeFace(card));
}

function render() {
  elements.playerScore.textContent = String(game.playerScore);
  elements.computerScore.textContent = String(game.computerScore);
  elements.playerCount.textContent = cardCountLabel(game.playerHand.length);
  elements.computerCount.textContent = cardCountLabel(game.computerHand.length);
  elements.stockCount.textContent = String(game.stock.length + (game.trumpAvailable ? 1 : 0));

  elements.computerHand.replaceChildren();
  for (let i = 0; i < game.computerHand.length; i++) {
    elements.computerHand.append(cardBack());
  }

  elements.playerHand.replaceChildren();
  for (const card of game.playerHand) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hand-card";
    button.disabled = game.currentTurn !== "player" || busy || game.finished;
    button.setAttribute("aria-label", "Gioca " + card.rank + " di " + card.suit);
    button.append(makeFace(card));
    button.addEventListener("click", () => playPlayerCard(card.id));
    elements.playerHand.append(button);
  }

  renderPlayed(elements.playerPlayed, game.table.playerCard);
  renderPlayed(elements.computerPlayed, game.table.computerCard);
  elements.trumpCard.replaceChildren(makeFace(game.trumpCard));

  if (game.finished) {
    if (game.playerScore > game.computerScore) {
      setStatus("Partita conclusa: hai vinto! Complimenti.");
    } else if (game.computerScore > game.playerScore) {
      setStatus("Partita conclusa: ha vinto il computer.");
    } else {
      setStatus("Partita conclusa: pareggio.");
    }
  } else if (busy) {
    setStatus("Il computer sta giocando…");
  } else if (game.currentTurn === "player") {
    setStatus(game.table.computerCard ? "Il computer ha aperto. Tocca a te rispondere." : "Tocca a te: scegli una carta.");
  } else {
    setStatus("Tocca al computer…");
  }
  elements.lastTrick.textContent = game.lastTrick;
}

function finishTrick() {
  const result = resolveTrick(game);
  busy = false;
  render();
  if (!result.finished && game.currentTurn === "computer") {
    busy = true;
    render();
    window.setTimeout(playComputerTurn, 550);
  }
}

function playPlayerCard(cardId) {
  if (busy || game.finished || game.currentTurn !== "player") return;

  const card = removeCard(game.playerHand, cardId);
  game.table.playerCard = card;

  if (!game.table.computerCard) {
    game.table.leadPlayer = "player";
    game.currentTurn = "computer";
    busy = true;
    render();
    window.setTimeout(playComputerTurn, 520);
  } else {
    busy = true;
    render();
    window.setTimeout(finishTrick, 850);
  }
}

function playComputerTurn() {
  if (game.finished) return;

  const responding = Boolean(game.table.playerCard);
  const opponentCard = responding ? game.table.playerCard : null;
  const leadSuit = opponentCard ? opponentCard.suitId : null;
  const card = chooseComputerCard(game.computerHand, opponentCard, game.trumpSuit, leadSuit);
  removeCard(game.computerHand, card.id);
  game.table.computerCard = card;

  if (!responding) {
    game.table.leadPlayer = "computer";
    game.currentTurn = "player";
    busy = false;
    render();
  } else {
    busy = true;
    render();
    window.setTimeout(finishTrick, 850);
  }
}

function newGame() {
  busy = false;
  game = createGame(deckDefinition);
  elements.lastTrick.textContent = "";
  render();
}

async function start() {
  try {
    const response = await fetch("./decks/napoletane.json");
    if (!response.ok) throw new Error("Impossibile caricare il mazzo napoletano.");
    deckDefinition = await response.json();
    newGame();
  } catch (error) {
    setStatus(error.message + " Ricarica la pagina per riprovare.");
    console.error(error);
  }
}

elements.newGame.addEventListener("click", newGame);
start();
