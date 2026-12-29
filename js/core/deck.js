export function createDeck(deckDefinition, decorate = () => ({})) {
  if (!deckDefinition?.cards?.ranks || !deckDefinition?.cards?.suits) {
    throw new Error("Definizione del mazzo non valida.");
  }

  const pattern = deckDefinition.cards.idPattern || "{rank}{suit}";
  const cards = [];

  for (const suit of deckDefinition.cards.suits) {
    for (const rank of deckDefinition.cards.ranks) {
      const id = pattern
        .replaceAll("{rank}", rank.id)
        .replaceAll("{suit}", suit.id);

      cards.push({
        id,
        rankId: rank.id,
        rank: rank.label,
        rankOrder: rank.order,
        suitId: suit.id,
        suit: suit.label,
        ...decorate(rank, suit)
      });
    }
  }

  return cards;
}

export function shuffle(cards, random = Math.random) {
  const result = [...cards];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function removeCardById(hand, cardId) {
  const index = hand.findIndex(card => card.id === cardId);
  if (index < 0) throw new Error("Carta non presente nella mano.");
  return hand.splice(index, 1)[0];
}

export function otherPlayer(player) {
  if (player === "player") return "computer";
  if (player === "computer") return "player";
  throw new Error("Giocatore non riconosciuto: " + player);
}
