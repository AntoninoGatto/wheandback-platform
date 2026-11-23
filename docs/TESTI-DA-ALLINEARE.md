# Testi ancora da allineare

Elenco del 23 novembre 2026. Nessuna grafica nuova. Il negozio pubblicato è `apps/storefront-next`. Il prototipo in `src/` e in `messages/` alla radice è congelato e non è il sito online.

## Storefront pubblicato

Queste stringhe promettono ancora un cashback all’acquirente o una donazione dell’1%. I flag `LOYALTY_REFERRAL_ENABLED`, `PROMO_CODES_ENABLED`, `CHARITY_ENABLED` e `TRADEMARK_LICENSE_SIGNED` restano spenti, ma i testi sono nel JSON e alcune lingue li mostrano se la pagina li legge.

- `apps/storefront-next/messages/it.json` — `charity.desc`: «Ogni mese devolviamo l'1% del fatturato…»
- `apps/storefront-next/messages/en.json` — `charity.desc` e `shop.cashback_label` («Cashback»)
- `apps/storefront-next/messages/fr.json` — `home.hero.subline2`, `home.how_it_works.step4_title`, `home.welcome.body`, `home.charity.desc`, `charity.desc`, `cashback.info_desc` (cashback sull’acquisto proprio)
- `apps/storefront-next/messages/es.json` — le stesse chiavi, inclusa la donazione dell’1% e il cashback dell’acquirente
- `apps/storefront-next/messages/de.json` — le stesse chiavi, inclusa la donazione dell’1%

La home italiana non mostra più quelle frasi. Il francese, lo spagnolo e il tedesco sì, se si apre la home in quella lingua.

Nessuna immagine del negozio pubblicato promette un’app, un cashback o una donazione. In `apps/storefront-next/public` ci sono solo le icone di Next e Vercel.

## Prototipo congelato

`src/` e `messages/*.json` alla radice contengono ancora «cashback sui tuoi acquisti», donazioni e «Whe&Back Coin». Non fanno parte del deploy. Non vanno corretti in questo ramo se il prototipo resta archivio.
