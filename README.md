# CarteSIO

**Carte Simulate Interattivamente Online** è una piattaforma pensata per giocare online a diversi giochi di carte.

Il progetto è in fase iniziale e il motore viene sviluppato gioco per gioco.

## Mazzi

La cartella [`decks/`](./decks/) contiene le definizioni JSON dei mazzi disponibili. Attualmente sono inclusi:

- **Carte napoletane**: 40 carte, con immagini JPG ospitate esternamente.
- **Carte francesi**: 52 carte senza jolly, con immagini SVG ospitate esternamente.

I mazzi descrivono ranghi, semi e riferimenti alle immagini. I valori e la forza delle carte dipendono dalle regole del singolo gioco.

La pagina [Mazzi](./decks.html) permette di esplorare visivamente le carte.

## Giochi

### Briscola

La [Briscola](./briscola.html) è giocabile contro il computer con il mazzo napoletano. Il motore JavaScript è separato dall'interfaccia in `js/briscola-engine.js`.

La logica del computer riprende quella dello script Python di riferimento:

- quando apre, sceglie la carta più debole, considerando tutte le carte non di briscola inferiori alle briscole;
- quando risponde, se può vincere sceglie la carta vincente con più punti; a parità di punti sceglie quella meno forte;
- se non può vincere, gioca la carta più debole.

Il motore gestisce distribuzione, briscola scoperta, pesca, prese e punteggio. La briscola scoperta resta disponibile come ultima carta da pescare, così vengono giocate tutte le 40 carte.

## Sviluppo

La home individua anche i file `.linec` presenti nella repository. Il motore della Briscola è un primo gioco eseguibile direttamente nella piattaforma.
