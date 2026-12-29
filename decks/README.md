# Mazzi di CarteSIO

Ogni file JSON in questa cartella descrive un mazzo. Le carte vengono generate combinando ogni rango con ogni seme: non è necessario elencare una per una le carte standard.

## Formato `cartesio.deck/v1`

- `id`: identificatore stabile del mazzo.
- `name` e `description`: informazioni descrittive.
- `cards.ranks`: ranghi disponibili, con identificatore, etichetta e ordine.
- `cards.suits`: semi disponibili.
- `cards.idPattern`: modello per costruire l'identificatore della carta.
- `cards.image`: base URL e modello del nome del file immagine.
- `source`: provenienza e licenza delle immagini.

L'ordine dei ranghi è soltanto un ordinamento strutturale del mazzo. Non assegna forza o punteggi: questi dipendono dalle regole del singolo gioco.

## Mazzi inclusi

| File | Carte | Immagini |
| --- | ---: | --- |
| [napoletane.json](./napoletane.json) | 40 | JPG esterni |
| [francesi.json](./francesi.json) | 52 | SVG esterni |

Le carte francesi sono senza jolly. Le napoletane usano i ranghi da 1 a 10, dove 8, 9 e 10 rappresentano rispettivamente Fante, Cavallo e Re.

## Generazione delle immagini

Sostituire i segnaposto `{rank}` e `{suit}` in `filePattern`, quindi concatenare il risultato a `baseUrl`.

Le URL puntano a revisioni Git specifiche, così un aggiornamento della repository sorgente non cambia silenziosamente le immagini usate da CarteSIO.

## Licenze e attribuzione

- **Napoletane:** immagini ospitate nel repository [OMerkel/scopa_marco](https://github.com/OMerkel/scopa_marco). Il suo README dichiara le immagini napoletane di pubblico dominio e le attribuisce a [Wikimedia Commons, Naples deck](https://commons.wikimedia.org/wiki/Category:Naples_deck).
- **Francesi:** immagini SVG di [Webisso/playing-cards](https://github.com/Webisso/playing-cards), distribuite con licenza MIT.

Le immagini non sono copiate nella repository CarteSIO. Le URL esterne richiedono una connessione e la disponibilità dei rispettivi host.

## Catalogo dei mazzi

Il file [`index.json`](./index.json) elenca le definizioni caricate dalla pagina `decks.html`. Per aggiungere un mazzo al visualizzatore:

1. crea una definizione JSON seguendo `cartesio.deck/v1`;
2. aggiungi il nome del file all'array `decks` in `index.json`.

La pagina genera le carte combinando ranghi e semi, costruisce le URL delle immagini usando `filePattern`, e mostra un segnaposto testuale se un'immagine non è raggiungibile.
