# STATO ATTUALE — WheBack

**Aggiornamento:** 2026-11-21  
**Stack pubblico:** Mercur API (`services/mercur-marketplace`) + storefront Next (`apps/storefront-next`) + PostgreSQL + Redis.  
**Prototipo Supabase (`:3000`):** congelato. Non è il sito che si pubblica. Le sezioni 1–11 sotto restano la fotografia del 2026-06-24.

## Modello a tre percorsi (20 novembre 2026)

Chi compra non riceve cashback. Su ogni carrello sceglie un solo percorso, spento finché il flag non è `true`:

1. `referrer` — un codice personale, prezzo pieno, premio in credito a chi segnala su ogni ordine. Niente legame fisso. Auto-segnalazione bloccata.
2. `none` — campo vuoto, prezzo pieno, la stessa quota va al budget `promo_internal`.
3. `coupons` — codici 3–13% , uno per riga. Premio e quota interna a zero su tutto l'ordine.

La fascia si calcola prima di arrotondare, in basis point interi: ≥50% → 35%, ≥42% → 27%, ≥36% → 21%, altrimenti nessun premio (`BELOW_TIER_POLICY=inactive`). La base del premio è il prezzo senza IVA. Lo sconto del codice si applica al prezzo IVA inclusa.

Il carrello di esempio usato nei test, in assenza del dossier da 94 scenari, è documentato nel test `benefit-model.unit.spec.ts`: lampada 122,00 € (base 100,00 €, fascia 35%), più 61,00 € (base 50,00 €, fascia 27%) e 24,40 € (base 20,00 €, fascia 21%). Da lì escono 52,70 € al segnalatore o al budget interno, 185,93 € pagati a novembre con i codici 13/8/3, e 192,15 € a dicembre con i codici 10/5 e la riga piccola scoperta. «Fino al 30/11 incluso» chiude alle 00:00 del 1° dicembre, fuso Europe/Rome.

Il ledger storico non si cancella. I nuovi movimenti nascono alla cattura del pagamento, una riga per beneficiario, chiave `reward:<ordine>:<riga>`. Nessun payout automatico. Pagine legali spente finché `LEGAL_APPROVED` non è true.

Il nome visibile è **WheBack**, senza e commerciale. Il marchio sul logo (header, footer, titolo della pagina) è ® se `TRADEMARK_LICENSE_SIGNED=true`, altrimenti ™. Il flag resta spento: la licenza non è firmata.

## Kit 20 novembre 2026 (allineato il 23 novembre)

Fonte di calcolo: `docs/kit-2026-11-20/14_Calcolo_per_riga.mjs`, copiato in `calcolo.ts`. Fasce sul costo senza IVA, confrontate prima di dividere: ≥50% → 35, ≥42% e &lt;50 → 27, ≥36% e &lt;42 → 21, sotto il 36% quota 0. Una campagna può solo abbassare la fascia. Arrotondamento half-up per riga, in centesimi. Modalità pubbliche `referrer` / `none` / `coupons` corrispondono a `segnalatore` / `vuoto` / `sconti`.

Dicembre, sul carrello 207,40 €: lampada 122,00 con coupon 7% → 113,46; bollitore 61,00 con 11% → 54,29; ciotola 24,40 senza coupon. Premio referral 48,70 € (fasce 27 / 35 / 21) contro 52,70 € a novembre. Coupon di novembre 185,93 €. I 94 scenari S01–S94 passano nei test unitari, non su un database vivo. S16: il CSV lascia l’importo aperto; il file 14 arrotonda 0,105 € a 11 centesimi.

Pilota demo `DEMO-P01`…`P10` in bozza, non pubblicato. Budget virtuale 100 €, spesa 0. Finestra 1–31 dicembre 2026, Europe/Rome. Flag premi, coupon pubblici, ® e beneficenza restano spenti. Spedizione demo 5,90 / 9,90, soglia 49 € descritta come inclusa nel servizio. Credito del segnalatore: in attesa al pagamento, spendibile dopo la consegna più 14 giorni, validità 12 mesi dal momento in cui diventa spendibile, preavviso 30 giorni. Sul percorso coupon il credito già maturato usabile è 0. Margine residuo minimo di simulazione 10%.

Testi ancora da rivedere, senza nuove grafiche: `docs/TESTI-DA-ALLINEARE.md`.

Checklist ancora vuota: `docs/COLLAUDO-S01-S94.md`. DNS, `wheback.com` e le variabili di produzione non si toccano in questo ramo.

## Blocco 1 — pubblicazione (aggiornato 2026-11-14)

## Blocco 1 — pubblicazione (aggiornato 2026-11-14)

Obiettivo del blocco: API deployabile e storefront che builda su Vercel, senza DNS e senza cashback/referral.

**Stato:** l’API è su Railway e lo storefront ha un preview Vercel verde. Si aspetta l’ok di Gabriele per il merge e per qualsiasi cutover. DNS e `wheback.com` restano fermi.

### Blocco 2 — checkout (in corso sul branch `cursor/blocchi-2-4`)

- Stripe test già condizionato alla chiave; webhook nativo `POST /hooks/payment/stripe`. Senza chiavi: «Pagamenti in configurazione».
- Checkout con indirizzo IT (CAP, provincia, telefono, codice fiscale opzionale, fatturazione separata) e pagina di conferma.
- Seed idempotente `seed-commerce-it.ts`: IVA 22% inclusa, region Italia (EUR) solo se `it` non è già in una region. La demo «Europe» non viene smontata. Lo stesso script aggiorna o crea Standard 5,90 EUR e Express 9,90 EUR, con regola `item_total` che azzera la standard sopra la soglia. Va rieseguito sul DB Railway (`npx medusa exec ./src/scripts/seed-commerce-it.ts`): il boot non lancia il seed.
- Email ordine via Resend se `RESEND_API_KEY` e `RESEND_FROM` ci sono, altrimenti no-op.
- Stripe Connect payout vendor: non attivato. Vedi `docs/BLOCCO-2-CHECKOUT.md`.

### Blocco 3 — cashback ledger

- Modulo Medusa `loyalty` con tabella append-only `cashback_entry` (accrual pending, unlock, cancel, redeem, adjust) e chiave di idempotenza.
- 5% del netto prodotti (IVA esclusa; spedizione e credito usato fuori base), sblocco a 14 giorni (`src/jobs/unlock-cashback.ts`), annullo su cancel/reso.
- Pagina storefront «Il mio cashback» e badge dal piano (`GET /store/loyalty/plan`).
- Il credito non è convertibile in denaro né trasferibile. `CREDIT_EXPIRY_DAYS` vuoto = nessuna scadenza.

### Blocco 4 — referral e piani

- Referral a un livello: codice, cookie 30 giorni, niente auto-invito (cliente, email, impronta pagamento, indirizzo). Premio sul primo ordine pagato, fasce 35/27/21, tetto mensile, stesso sblocco a 14 giorni.
- Piani commissione con priorità prodotto, vendor, categoria, default. Snapshot sulla riga. Bozza approvabile solo da un altro operatore.
- Admin Mercur: pagina «Programma premi». Storefront: «Invita un amico» con simulatore.
- Bozze legali marcate BOZZA DA VALIDARE, banner cookie, sitemap, robots, security headers.
- Formulazione storica del 14 novembre, sostituita il 20 novembre dal modello a tre percorsi descritto in cima. Non si usa più «fino al 105%».

### Chiuso nel codice

- Hosting API scelto: **Railway** (Dockerfile + `railway.json` letto a ogni deploy; IaC in `.railway/railway.ts`, non ancora applicato). Motivazione e alternative in `docs/BLOCCO-1-DEPLOY.md`.
- Il processo API non gira come root. Home e `XDG_CONFIG_HOME` sono `/home/medusa` (scrivibile). Non servono più `XDG_CONFIG_HOME=/tmp/.config` né `RAILWAY_RUN_UID=0`. L’entrypoint, da root, assegna il volume `/app/.medusa/server/static` all’utente `medusa` (uid 1001) e poi fa `runuser`.
- Avvio di produzione: migrazione non interattiva (`medusa db:migrate --execute-safe-links`) poi `medusa start`. Seed e utente admin sono comandi separati, non partono a ogni boot.
- `.env.example` API completo (Postgres, Redis, JWT/COOKIE, `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS`, `VENDOR_CORS`, URL pannelli e file, Stripe opzionale). Nessun segreto.
- Storefront: Root Directory di progetto `apps/storefront-next`, `vercel.json` solo con il framework Next (niente install/build command custom: quelli facevano fallire il preview). Node 22. `turbopack.root` è la cartella dell’app, così il lockfile del prototipo non diventa la root. Montserrat è un font variabile. Il build di default è Turbopack, come l’ultimo deploy Vercel verde su `main`.
- `.env.example` storefront: `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, publishable key, `NEXT_PUBLIC_DEFAULT_REGION_COUNTRY=it`, `NEXT_PUBLIC_STRIPE_PK`.
- CORS allineato: localhost dello storefront e regex `https://*.vercel.app` (preview e production) su `STORE_CORS` e `AUTH_CORS`. `wheback.com` non è incluso.
- Il carrello sceglie la region che contiene il paese `it` (il seed demo crea “Europe”, EUR, con l’Italia).
- CI: `.github/workflows/deploy-checks.yml` (build storefront con l’example; build API + migrate + start + `/health`).
- Verifica locale 2026-11-11: `npm ci` + build dello storefront con `.env.example`; build di produzione dell’API, migrazioni, Redis (event bus, cache, workflow, locking) e `GET /health` = 200. Senza `STRIPE_API_KEY` il processo parte; il provider Stripe si accende solo con la chiave.

### Resta a un umano

- Ok di Gabriele per il merge della PR e, solo dopo, per il cutover DNS. Non unire finché non lo chiede.
- Sul servizio Railway togliere le workaround `XDG_CONFIG_HOME=/tmp/.config` e `RAILWAY_RUN_UID=0`, poi redeploy di questa immagine.
- Volume già previsto su `/app/.medusa/server/static`. L’entrypoint lo rende scrivibile da uid 1001 a ogni avvio.
- Prima di `railway config apply`, controllare che il servizio si chiami `mercur-api`. Il file IaC non dichiara Postgres né Redis. Fino all’apply resta valido `services/mercur-marketplace/railway.json` (letto dal deploy fino al 2026-12-01).
- Cambiare la password del vendor demo creato dal seed prima di clienti veri.

### Non è questo blocco

- DNS GoDaddy, `wheback.com`, `api.wheback.com`, cutover.
- Stripe live, webhook pubblico, spedizioni, email ordine, pagine legali.
- Cashback e referral.

Guida click-by-click: `docs/BLOCCO-1-DEPLOY.md`.

---

## Fotografia 2026-06-24 — prototipo Supabase (storico)

**Data documento:** 2026-06-24  
**Percorso locale:** `C:\Users\Nino\Desktop\wheback-platform`  
**Stack di quella fotografia:** Next.js 16 + Supabase (PostgreSQL) + Stripe (placeholder) + CJ Dropshipping + OpenAI  
**Destinazione approvata:** Medusa.js + Mercur + Next.js storefront + app mobile + PostgreSQL + Redis (vedi `DECISIONI-TECNICHE.md`)

> **Regola operativa:** fino a completamento architettura e repository GitHub, **non aggiungere nuove funzionalità** al prototipo. Solo documentazione, fix critici e preparazione migrazione.

---

## 1. Riepilogo esecutivo

Il prototipo realizzato con Cursor Pro è un **marketplace/e-commerce funzionante a livello demo**, con:

- Frontend pubblico multilingua (IT, EN, FR, ES, DE)
- Area admin, area venditore/partner, auth Supabase
- Import prodotti CJ Dropshipping con regole catalogo
- Logiche business cashback/referral/beneficenza **codificate** (costanti + DB parziale)
- Onboarding fornitori con inviti, contratto, approvazione admin

**Non è ancora** una piattaforma production-ready: mancano test, Git, ambienti separati, modularizzazione, Stripe reale, app mobile, Redis, audit trail completo, MFA.

---

## 2. Funzionalità implementate

### A. Frontend pubblico (pagine)

| Area | Route esempio | Stato | Note |
|------|---------------|-------|------|
| Homepage | `/it` | ✅ Funzionante | Hero, come funziona, prodotti trending, beneficenza |
| Shop | `/it/shop` | ✅ Funzionante | Catalogo + ricerca CJ con filtri tier |
| Scheda prodotto | `/it/shop/[slug]` | ✅ Funzionante | Immagini, recensioni CJ importate |
| Cashback | `/it/cashback` | ✅ Pagina informativa | Logica DB parziale |
| Referral | `/it/referral` | ✅ Pagina + UI | Logica multilivello in DB |
| Beneficenza | `/it/beneficenza` | ✅ Pagina | 1% fatturato — report admin |
| Produttori / B2B | `/it/produttori` | ✅ Pagina | Candidatura partner |
| Chi siamo, FAQ, Blog, Contatti, Regole | varie | ✅ Presenti | Alcuni contenuti da allineare al PRD |
| Login / Registrazione | `/it/auth/*` | ✅ Supabase Auth | |
| Dashboard cliente | `/it/dashboard` | ✅ Base | |
| Checkout success | `/it/checkout/success` | ⚠️ Parziale | Stripe non configurato |
| Contratto partner | `/it/legal/contratto-partner` | ✅ Stampabile | |
| Onboarding partner | `/it/partner/invito/[token]` | ✅ Funzionante | Richiede migration 012 |
| Partner in attesa | `/it/partner/in-attesa` | ✅ Funzionante | |

### B. Admin (`/it/admin/*`)

| Sezione | Stato | Note |
|---------|-------|------|
| Dashboard admin | ✅ | |
| Import CJ Dropshipping | ✅ | Ricerca + import con regole catalogo |
| Log import | ✅ | |
| Prodotti | ✅ | Approvazione / gestione |
| Utenti | ✅ | |
| Venditori / Partner | ✅ | Approva, rifiuta, contratto ricevuto |
| Inviti Partner | ✅ | TGP SRL invitato |
| Beneficenza, Royalty, Piano marketing | ✅ | Report / gestione base |

### C. Area venditore (`/it/seller/*`)

| Sezione | Stato | Note |
|---------|-------|------|
| Dashboard venditore | ✅ | Gate se non approvato → in-attesa |
| Prodotti | ✅ | Lista prodotti partner |
| Nuovo prodotto | ✅ | Validazione server-side regole catalogo |
| Statistiche | ✅ | Base |

### D. API routes (`/api/*`)

| Endpoint | Funzione |
|----------|----------|
| `/api/checkout` | Checkout Stripe (chiavi placeholder) |
| `/api/webhook` | Webhook Stripe |
| `/api/shop/search` | Ricerca shop locale + CJ, traduzione query |
| `/api/dropshipping/search` | Ricerca catalogo CJ admin |
| `/api/dropshipping/import` | Import prodotto CJ in DB |
| `/api/dropshipping/backfill-media` | Backfill immagini |
| `/api/cron/sync-dropshipping` | Sync programmato (Vercel cron) |

### E. Database Supabase (12 migration)

| File | Contenuto |
|------|-----------|
| `001_users_roles.sql` | profiles, seller_profiles, ruoli |
| `002_products.sql` | products, categorie |
| `003_orders.sql` | ordini |
| `004_cashback.sql` | cashback_transactions |
| `005_referral.sql` | referral, rewards |
| `006_royalty.sql` | royalty reports |
| `007_marketing_plan.sql` | marketing_plans |
| `008_dropshipping.sql` | colonne CJ, supplier |
| `009_fix_rls_recursion.sql` | `is_admin()` SECURITY DEFINER |
| `010_product_enrichment.sql` | reviews, listed_num, weight |
| `011_supplier_tier_trending.sql` | tier partner/premium/cj, trending |
| `012_seller_onboarding.sql` | inviti, contratto, RLS partner |

**Progetto Supabase cloud:** `oszzfaidnujxytrohjrb.supabase.co`

---

## 3. Logiche business già codificate (da recuperare in Medusa)

File chiave da migrare come **specifica**, non copia-incolla:

| File | Contenuto recuperabile |
|------|------------------------|
| `wheback.prd.md` | PRD ufficiale brand, legal, funzioni |
| `src/constants/cashback.ts` | Margini 50%, cashback 5–35%, referral 35%, beneficenza 1% |
| `src/constants/categories.ts` | Categorie fase 1, blacklist prodotti |
| `src/constants/partner-contract.ts` | Testo contratto partner |
| `src/lib/dropshipping/catalog-rules.ts` | Regole CJ: prezzo min €3, listedNum ≥ 10, stock EU IT |
| `src/lib/seller/partner-catalog-rules.ts` | Validazione prodotti partner |
| `src/lib/shop/trending.ts` | Ranking Partner > Premium > CJ |
| `src/lib/search/translate-query.ts` | Ricerca multilingua → inglese per CJ |
| `messages/*.json` | Traduzioni UI (5 lingue) |
| Componenti `src/components/home/*`, `layout/*` | Grafica brand Montserrat, #00b295, #253866 |

---

## 4. Componenti UI recuperabili (frontend Next.js)

Da riusare in `apps/storefront-next/`:

- `Navbar`, `Footer`, `HeroSection`, `HowItWorks`, `FeaturedProducts`
- `ProductCard`, `ShopPageClient`, `ProductDetailClient`
- `CashbackPageClient`, `ReferralPageClient`, `BeneficenzaPageClient`
- `AdminSidebar`, `SellerSidebar`, `PartnerInviteClient`
- Stili globali Montserrat in `globals.css`

---

## 5. Librerie npm in uso

| Pacchetto | Versione | Uso |
|-----------|----------|-----|
| next | 16.2.9 | Framework |
| react / react-dom | 19.2.4 | UI |
| tailwindcss | 4.x | Stili |
| @supabase/supabase-js, @supabase/ssr | 2.x / 0.12 | Auth + DB (**da sostituire con Medusa backend**) |
| next-intl | 4.13 | i18n (**mantenere**) |
| stripe | 22.x | Pagamenti (**mantenere, estendere Connect**) |
| openai | 6.x | AI descrizioni/traduzione (**modulo ai-service**) |
| zod | 4.x | Validazione (**mantenere in packages/validators**) |
| zustand | 5.x | State client |
| @tanstack/react-query | 5.x | Fetch client |
| lucide-react | 1.x | Icone |
| react-hook-form | 7.x | Form |

**Dev:** eslint, typescript, supabase CLI

---

## 6. Cosa è fragile o non scalabile (da riscrivere)

| Problema | Dettaglio | Azione futura |
|----------|-----------|---------------|
| Backend monolitico in Next.js | API routes + Supabase misti nel frontend | Spostare su Medusa + microservizi |
| Nessun Git / CI | Codice solo su PC, nessuna history | **Priorità 1:** GitHub privato |
| Nessun test automatico | Zero test nel progetto | Aggiungere test per ogni modulo |
| Cashback come campo numerico | Non full ledger audit trail | Modulo `CashbackMovement` come da direttiva |
| Stripe placeholder | Checkout non operativo | Configurare Stripe test → Connect |
| Supabase accoppiato al frontend | Lock-in parziale, RLS complesso | Migrare modello dati su Medusa PostgreSQL |
| CJ integrato ad hoc | Logica in `lib/dropshipping/*` | `supplier-import-service` |
| Email partner manuale | mailto, no Resend/SendGrid | `notification-service` |
| Cache `.next` da copia PC | Causava loop refresh (risolto con `--webpack`) | Docker + ambienti puliti |
| Segreti esposti in chat passate | Chiavi in conversazioni | Rotazione chiavi obbligatoria |
| Git non installato su PC Nino | Impossibile push | Installare Git |
| No staging/prod separati | Solo localhost + Supabase cloud | infrastructure/docker |

---

## 7. Problemi noti / risolti

| Problema | Stato |
|----------|-------|
| PowerShell blocca `npm` | Workaround: `npm.cmd run dev` |
| Loop refresh localhost | ✅ Risolto: eliminata cache `.next` + `next dev --webpack` |
| CJ Auth failed (API key) | Risolto su altro PC con chiave corretta |
| Shop vuoto (filtro CJ) | Risolto: prodotti importati visibili in DB |
| Migration SQL path invece di contenuto | Documentato per Supabase SQL Editor |
| Migration 012 partner | Eseguita (2026-06-24) |
| Invito TGP SRL | Inviato, in attesa onboarding fornitore |

---

## 8. Cosa NON esiste ancora

- App mobile (Flutter / React Native)
- Medusa.js / Mercur backend
- Redis
- Repository GitHub / branch main-develop-staging
- Test automatici
- MFA admin/fornitori
- Audit log completo
- Stripe Connect / Mangopay split payment
- Import CSV/XLSX generico fornitori
- Push notifications
- Ambiente staging dedicato
- Documentazione API formale (OpenAPI)

---

## 9. Inventario file sorgente

- **~103 file** TypeScript/TSX in `src/`
- **12 migration** SQL in `supabase/migrations/`
- **5 file** traduzione in `messages/`
- **PRD:** `wheback.prd.md` (root)

---

## 10. Prossimi passi obbligatori (dalla direttiva tecnica)

1. ☐ Creare repository **GitHub privato** (intestato Whe&Back / Buy All Free LTD)
2. ☐ Installare **Git** su questo PC
3. ☐ Push codice attuale su branch `main` (prototipo storico) + `develop`
4. ☐ Completare documentazione in `docs/`
5. ☐ Definire mappa migrazione prototipo → Medusa/Mercur
6. ☐ **Non** sviluppare nuove feature finché punti 1–5 non sono approvati da Antonino Gatti
7. ☐ Rotazione chiavi API esposte in chat

---

## 11. Valutazione migrazione per area

| Area prototipo | Recupero in Medusa/Mercur | Sforzo |
|----------------|---------------------------|--------|
| Grafica / componenti UI | Alto — convertire in storefront Next | Medio |
| i18n messages | Alto — riusare JSON | Basso |
| Regole business (constants) | Alto — moduli dedicati | Basso |
| Pagine informative | Alto | Basso |
| Auth Supabase | Basso — rifare con Medusa customer | Alto |
| Schema DB Supabase | Medio — confrontare con modello Medusa | Alto |
| CJ dropshipping | Medio — portare in import service | Medio |
| Cashback / referral | Medio — logica sì, implementazione no | Alto |
| Admin custom | Medio — Mercur vendor dashboard + custom | Alto |
| Partner onboarding | Alto — flusso validato, rifare su API | Medio |

---

*Documento generato per allineamento con la direttiva tecnica di Antonino Gatti. Aggiornare ad ogni milestone.*
