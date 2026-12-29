import { getCaptureOptions, getPrimieraValue } from "./engine.js";

function cardRisk(card) {
  let risk = getPrimieraValue(card) / 30;
  if (card.suitId === "d") risk += 0.65;
  if (card.rankId === "7" && card.suitId === "d") risk += 8;
  return risk;
}

function captureValue(cards) {
  return cards.reduce((score, card) => {
    let value = 0.45 + getPrimieraValue(card) / 45;
    if (card.suitId === "d") value += 0.75;
    if (card.rankId === "7" && card.suitId === "d") value += 8;
    return score + value;
  }, 0);
}

export function chooseComputerMove(game, random = Math.random) {
  const candidates = [];

  for (const card of game.computerHand) {
    const options = getCaptureOptions(card, game.table);

    if (options.length) {
      for (const option of options) {
        const captured = game.table.filter(tableCard => option.includes(tableCard.id));
        const clearsTable = captured.length === game.table.length;
        const finalMove = game.stock.length === 0 &&
          game.playerHand.length === 0 && game.computerHand.length === 1;

        candidates.push({
          card,
          captureIds: option,
          score: captureValue(captured) + (clearsTable && !finalMove ? 2.4 : 0) - cardRisk(card) * 0.2
        });
      }
    } else {
      candidates.push({
        card,
        captureIds: [],
        score: -cardRisk(card) + random() * 0.08
      });
    }
  }

  if (!candidates.length) throw new Error("Il computer non ha carte da giocare.");
  return candidates.reduce((best, candidate) => candidate.score > best.score ? candidate : best);
}
