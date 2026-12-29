import { createGame, getCaptureOptions, playCard } from "./engine.js";
import { chooseComputerMove } from "./ai.js";
import { createCardImage, createCardBack, cardCountLabel } from "../../ui/cards.js";

const elements = {
  playerHand: document.getElementById("scopa-player-hand"),
  computerHand: document.getElementById("scopa-computer-hand"),
  table: document.getElementById("scopa-table"),
  playerCaptured: document.getElementById("player-captured"),
  computerCaptured: document.getElementById("computer-captured"),
  playerScore: document.getElementById("player-score"),
  computerScore: document.getElementById("computer-score"),
  playerScope: document.getElementById("player-scope"),
  computerScope: document.getElementById("computer-scope"),
  round: document.getElementById("round-number"),
  stock: document.getElementById("stock-count"),
  status: document.getElementById("status-message"),
  details: document.getElementById("round-details"),
  confirm: document.getElementById("confirm-capture"),
  cancel: document.getElementById("cancel-selection"),
  newGame: document.getElementById("new-game")
};

let deckDefinition;
let game;
let selectedCardId = null;
let selectedCaptureIds = [];
let captureOptions = [];
let busy = false;

function setStatus(message) {
  elements.status.textContent = message;
}

function isValidSelection() {
  const selected = [...selectedCaptureIds].sort();
  return captureOptions.some(option =>
    option.length === selected.length &&
    [...option].sort().every((id, index) => id === selected[index])
  );
}

function resetSelection() {
  selectedCardId = null;
  selectedCaptureIds = [];
  captureOptions = [];
}

function showRoundScore() {
  const score = game.lastRoundScore;
  if (!score) return "";
  const p = score.player;
  const c = score.computer;
  return "Ultimo round: scope " + p.scope + "-" + c.scope +
    " · carte " + p.cards + "-" + c.cards +
    " · denari " + p.denari + "-" + c.denari +
    " · primiera " + p.primiera + "-" + c.primiera +
    " · punti " + p.points + "-" + c.points + ".";
}

function render() {
  elements.playerScore.textContent = String(game.playerScore);
  elements.computerScore.textContent = String(game.computerScore);
  elements.playerScope.textContent = String(game.scope.player);
  elements.computerScope.textContent = String(game.scope.computer);
  elements.round.textContent = String(game.round);
  elements.stock.textContent = String(game.stock.length);
  elements.playerCaptured.textContent = game.captured.player.length + " prese";
  elements.computerCaptured.textContent = game.captured.computer.length + " prese";

  elements.computerHand.replaceChildren();
  for (const card of game.computerHand) {
    const back = createCardBack("small-back");
    elements.computerHand.append(back);
  }

  elements.playerHand.replaceChildren();
  for (const card of game.playerHand) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "hand-card" + (card.id === selectedCardId ? " selected" : "");
    button.disabled = busy || game.finished || game.currentTurn !== "player";
    button.setAttribute("aria-label", "Seleziona " + card.rank + " di " + card.suit);
    button.append(createCardImage(deckDefinition, card));
    button.addEventListener("click", () => selectPlayerCard(card.id));
    elements.playerHand.append(button);
  }

  elements.table.replaceChildren();
  const selectableIds = new Set(captureOptions.flat());
  for (const card of game.table) {
    const button = document.createElement("button");
    button.type = "button";
    const selected = selectedCaptureIds.includes(card.id);
    button.className = "table-card" +
      (selectableIds.has(card.id) ? " capture-available" : "") +
      (selected ? " capture-selected" : "");
    button.disabled = !selectedCardId || !selectableIds.has(card.id) || busy;
    button.setAttribute("aria-label", (selected ? "Deseleziona " : "Seleziona per la presa ") + card.rank + " di " + card.suit);
    button.append(createCardImage(deckDefinition, card));
    button.addEventListener("click", () => toggleCaptureCard(card.id));
    elements.table.append(button);
  }

  elements.confirm.disabled = busy || !selectedCardId || !isValidSelection();
  elements.cancel.disabled = busy || !selectedCardId;
  elements.confirm.hidden = !selectedCardId || captureOptions.length === 0;
  elements.cancel.hidden = !selectedCardId;

  if (game.finished) {
    setStatus(game.winner === "player" ? "Partita conclusa: hai vinto!" :
      game.winner === "computer" ? "Partita conclusa: ha vinto il computer." : "Partita conclusa in pareggio.");
  } else if (busy) {
    setStatus("Il computer sta giocando…");
  } else if (selectedCardId) {
    setStatus("Scegli sul tavolo le carte da prendere, poi conferma la presa.");
  } else if (game.currentTurn === "player") {
    setStatus("Tocca a te: scegli una carta dalla tua mano.");
  } else {
    setStatus("Tocca al computer…");
  }

  elements.details.textContent = game.lastRoundScore ? showRoundScore() : "";
}

function selectPlayerCard(cardId) {
  if (busy || game.finished || game.currentTurn !== "player") return;

  resetSelection();
  selectedCardId = cardId;
  const card = game.playerHand.find(item => item.id === cardId);
  captureOptions = getCaptureOptions(card, game.table);

  if (!captureOptions.length) {
    playPlayerMove([]);
    return;
  }

  render();
}

function toggleCaptureCard(cardId) {
  if (!selectedCardId || busy) return;

  if (selectedCaptureIds.includes(cardId)) {
    selectedCaptureIds = selectedCaptureIds.filter(id => id !== cardId);
  } else {
    selectedCaptureIds = [...selectedCaptureIds, cardId];
  }
  render();
}

function playPlayerMove(captureIds) {
  const cardId = selectedCardId;
  resetSelection();
  try {
    playCard(game, "player", cardId, captureIds);
    afterMove("player");
  } catch (error) {
    setStatus(error.message);
    render();
  }
}

function afterMove(player) {
  render();
  if (game.finished) return;

  if (game.currentTurn === "computer") {
    busy = true;
    render();
    window.setTimeout(playComputerMove, 650);
  } else if (game.lastRoundScore && game.roundHistory.length) {
    busy = false;
    render();
  }
}

function playComputerMove() {
  if (game.finished) return;

  try {
    const move = chooseComputerMove(game);
    playCard(game, "computer", move.card.id, move.captureIds);
    busy = false;
    render();
  } catch (error) {
    busy = false;
    setStatus("Errore del computer: " + error.message);
    console.error(error);
    render();
  }
}

function cancelSelection() {
  resetSelection();
  render();
}

function newGame() {
  busy = false;
  resetSelection();
  game = createGame(deckDefinition);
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

elements.confirm.addEventListener("click", () => {
  if (isValidSelection()) playPlayerMove(selectedCaptureIds);
});
elements.cancel.addEventListener("click", cancelSelection);
elements.newGame.addEventListener("click", newGame);
start();
