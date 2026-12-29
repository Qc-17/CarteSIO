export function getCardImageUrl(deckDefinition, card) {
  const image = deckDefinition.cards.image;
  const filename = image.filePattern
    .replaceAll("{rank}", encodeURIComponent(card.rankId))
    .replaceAll("{suit}", encodeURIComponent(card.suitId));
  return image.baseUrl.replace(/\/$/, "") + "/" + filename;
}

export function createCardImage(deckDefinition, card, className = "") {
  const image = document.createElement("img");
  image.className = className;
  image.src = getCardImageUrl(deckDefinition, card);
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

export function createCardBack(className = "") {
  const back = document.createElement("span");
  back.className = ("card-back " + className).trim();
  back.setAttribute("aria-hidden", "true");
  return back;
}

export function cardCountLabel(amount) {
  return amount + (amount === 1 ? " carta" : " carte");
}
