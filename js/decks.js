const manifestUrl = "./decks/index.json";

const deckSelect = document.getElementById("deck-select");
const suitSelect = document.getElementById("suit-select");
const searchInput = document.getElementById("card-search");
const grid = document.getElementById("cards-grid");
const title = document.getElementById("deck-title");
const description = document.getElementById("deck-description");
const count = document.getElementById("card-count");
const dialog = document.getElementById("card-dialog");
const dialogTitle = document.getElementById("dialog-title");
const dialogCaption = document.getElementById("dialog-caption");
const dialogImageWrap = document.getElementById("dialog-image-wrap");
const dialogClose = document.getElementById("dialog-close");

let decks = [];
let activeDeck = null;

function imageUrl(deck, rank, suit) {
  const image = deck.cards.image;
  const filename = image.filePattern
    .replaceAll("{rank}", encodeURIComponent(rank.id))
    .replaceAll("{suit}", encodeURIComponent(suit.id));
  return image.baseUrl.replace(/\/$/, "") + "/" + filename;
}

function cardFallback(rank, suit) {
  const fallback = document.createElement("div");
  fallback.className = "card-fallback";

  const rankLabel = document.createElement("strong");
  rankLabel.textContent = rank.label;

  const suitLabel = document.createElement("span");
  suitLabel.textContent = suit.symbol || suit.label;

  fallback.append(rankLabel, suitLabel);
  return fallback;
}

function makeImage(deck, rank, suit, className) {
  const image = document.createElement("img");
  image.className = className;
  image.src = imageUrl(deck, rank, suit);
  image.alt = rank.label + " di " + suit.label;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => {
    const fallback = cardFallback(rank, suit);
    image.replaceWith(fallback);
  }, { once: true });
  return image;
}

function makeCard(deck, rank, suit) {
  const name = rank.label + " di " + suit.label;
  const tile = document.createElement("button");
  tile.type = "button";
  tile.className = "card-tile";
  tile.setAttribute("aria-label", "Visualizza " + name);

  const imageWrap = document.createElement("span");
  imageWrap.className = "card-image-wrap";
  imageWrap.append(makeImage(deck, rank, suit, "card-image"));

  const caption = document.createElement("span");
  caption.className = "card-caption";
  caption.textContent = name;

  tile.append(imageWrap, caption);
  tile.addEventListener("click", () => openCard(deck, rank, suit));
  return tile;
}

function openCard(deck, rank, suit) {
  const name = rank.label + " di " + suit.label;
  dialogTitle.textContent = name;
  dialogCaption.textContent = deck.name;
  dialogImageWrap.replaceChildren(makeImage(deck, rank, suit, "dialog-image"));
  dialog.showModal();
}

function updateSuitOptions() {
  const previous = suitSelect.value;
  suitSelect.replaceChildren();

  const all = document.createElement("option");
  all.value = "";
  all.textContent = "Tutti i semi";
  suitSelect.append(all);

  for (const suit of activeDeck.cards.suits) {
    const option = document.createElement("option");
    option.value = suit.id;
    option.textContent = suit.label;
    suitSelect.append(option);
  }

  suitSelect.value = activeDeck.cards.suits.some(suit => suit.id === previous) ? previous : "";
  suitSelect.disabled = false;
}

function renderCards() {
  if (!activeDeck) return;

  const query = searchInput.value.trim().toLocaleLowerCase("it");
  const selectedSuit = suitSelect.value;
  const cards = [];

  for (const suit of activeDeck.cards.suits) {
    if (selectedSuit && suit.id !== selectedSuit) continue;
    for (const rank of activeDeck.cards.ranks) {
      const searchable = (rank.label + " " + suit.label + " " + rank.id + " " + suit.id)
        .toLocaleLowerCase("it");
      if (searchable.includes(query)) cards.push({ rank, suit });
    }
  }

  grid.replaceChildren();
  count.textContent = cards.length + (cards.length === 1 ? " carta" : " carte");

  if (!cards.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Nessuna carta corrisponde alla ricerca.";
    grid.append(empty);
    return;
  }

  for (const { rank, suit } of cards) {
    grid.append(makeCard(activeDeck, rank, suit));
  }
}

function selectDeck(index) {
  activeDeck = decks[index];
  title.textContent = activeDeck.name;
  description.textContent = activeDeck.description || "";
  searchInput.value = "";
  updateSuitOptions();
  renderCards();
}

async function loadDecks() {
  try {
    const manifestResponse = await fetch(manifestUrl);
    if (!manifestResponse.ok) throw new Error("Impossibile caricare l'indice dei mazzi.");
    const manifest = await manifestResponse.json();

    const loadedDecks = await Promise.all(manifest.decks.map(async path => {
      const response = await fetch("./decks/" + path);
      if (!response.ok) throw new Error("Impossibile caricare " + path);
      const deck = await response.json();
      if (!deck.cards?.ranks?.length || !deck.cards?.suits?.length || !deck.cards?.image) {
        throw new Error("Definizione non valida: " + path);
      }
      return deck;
    }));

    decks = loadedDecks;
    deckSelect.replaceChildren();

    for (let index = 0; index < decks.length; index++) {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = decks[index].name;
      deckSelect.append(option);
    }

    deckSelect.disabled = false;
    selectDeck(0);
  } catch (error) {
    title.textContent = "Mazzi non disponibili";
    description.textContent = "Non è stato possibile caricare le definizioni dei mazzi.";
    count.textContent = "Errore";
    grid.replaceChildren();
    const status = document.createElement("div");
    status.className = "status";
    status.textContent = error.message + " Riprova quando la connessione è disponibile.";
    grid.append(status);
    console.error(error);
  }
}

deckSelect.addEventListener("change", () => selectDeck(Number(deckSelect.value)));
suitSelect.addEventListener("change", renderCards);
searchInput.addEventListener("input", renderCards);
dialogClose.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

loadDecks();
