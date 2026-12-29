# CarteSIO

**Carte Simulate Interattivamente Online** è una piattaforma per giocare a diversi giochi di carte.

## Struttura del progetto

Il codice è organizzato per livelli, così le regole di un gioco non devono occuparsi di disegnare le carte e l'interfaccia non deve conoscere i dettagli delle regole.

```text
js/
├── core/
│   └── deck.js              # Creazione, mescolamento e gestione delle carte
├── ui/
│   └── cards.js             # Rendering condiviso di carte e dorsi
└── games/
    ├── briscola/
    │   ├── engine.js        # Regole e stato della Briscola
    │   └── controller.js    # Collegamento tra motore e interfaccia
    └── scopa/
        ├── engine.js        # Regole, prese e punteggio
        ├── ai.js            # Strategia del computer
        └── controller.js    # Collegamento tra motore e interfaccia
```

### Livelli

- **Core**: funzioni indipendenti dai singoli giochi. Costruisce carte a partire dai mazzi JSON, mescola e rimuove carte.
- **UI**: componenti visivi riutilizzabili, come immagini delle carte e dorsi.
- **Games**: ogni gioco ha il proprio motore. L'IA è separata dalle regole quando serve.
- **Pagine e CSS**: definiscono il tavolo e collegano i componenti al controller.

## Mazzi

La cartella [`decks/`](./decks/) contiene le definizioni JSON dei mazzi:

- **Carte napoletane**: 40 carte, immagini JPG ospitate esternamente.
- **Carte francesi**: 52 carte senza jolly, immagini SVG ospitate esternamente.

I mazzi descrivono ranghi, semi e immagini. Il valore delle carte è definito dal singolo gioco.

## Giochi

### [Briscola](./briscola.html)

Giocabile contro il computer con le carte napoletane. Il motore conserva la logica dello script Python di riferimento: il computer apre con la carta più debole, risponde con la carta vincente di maggior valore in punti quando può, altrimenti gioca la più debole.

### [Scopa](./scopa.html)

Giocabile contro il computer con le carte napoletane. Include:

- distribuzione iniziale di quattro carte sul tavolo e tre a testa;
- prese per valore uguale o per somma;
- precedenza obbligatoria alla carta di valore uguale;
- scope, settebello, denari, maggioranza di carte e primiera;
- conteggio progressivo fino a 11 punti;
- scelta delle combinazioni di presa da parte del giocatore;
- assegnazione delle carte rimaste sul tavolo a chi ha effettuato l'ultima presa;
- nessuna scopa assegnata quando l'ultima giocata della partita svuota il tavolo.

L'IA è in un modulo separato e valuta le prese, le carte di primiera, i denari, il settebello e la possibilità di fare scopa.

## Mazzi e regole

Le immagini sono esterne e definite nei JSON dei mazzi. Le regole, invece, restano nei motori dei giochi: un mazzo non decide da solo quanto vale una carta.
