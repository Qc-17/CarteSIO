# CarteSIO

**Carte Simulate Interattivamente Online** è una piattaforma pensata per giocare online a diversi giochi di carte.

Il progetto è in fase iniziale: il motore di gioco deve ancora essere sviluppato.

## Mazzi

La cartella [`decks/`](./decks/) contiene le definizioni JSON dei mazzi disponibili. Attualmente sono inclusi:

- **Carte napoletane**: 40 carte, con immagini JPG ospitate esternamente.
- **Carte francesi**: 52 carte senza jolly, con immagini SVG ospitate esternamente.

I mazzi descrivono ranghi, semi e riferimenti alle immagini. I valori e la forza delle carte non sono definiti dal mazzo: dipendono dalle regole del singolo gioco.

Per il formato delle definizioni e le fonti delle immagini, consulta [`decks/README.md`](./decks/README.md).

La pagina [Mazzi](./decks.html) permette di esplorare visivamente le carte, filtrare per seme e cercare per nome. L'elenco dei mazzi caricati è mantenuto in [`decks/index.json`](./decks/index.json).

## Giochi

I giochi sono attualmente pensati per essere descritti tramite file **`.linec`**. La home individua automaticamente quelli presenti nella repository e permette di cercarli.
