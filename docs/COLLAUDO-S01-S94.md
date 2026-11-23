# Collaudo S01–S94

Esecuzione del 23 novembre 2026 sul motore unitario (`scenari-kit.ts` + `calcolo.ts`), confrontato con `03_Scenari.csv` e con `14_Calcolo_per_riga.mjs`.
Non è stato eseguito contro un database Medusa: non c’era un Postgres di collaudo in questo ambiente. Il seed demo resta in bozza nel codice.

Esito: **94 superati, 0 falliti.**

S16 è superato sul nome esito. Il CSV non scrive l’importo (scelta fra 10 e 11 centesimi ancora aperta nel foglio). Il file 14, fonte del calcolo, arrotonda 0,105 € a **11 centesimi**.

| ID | Esito dossier | Motore | Nota |
| --- | --- | --- | --- |
| S01 | SOTTO_36 | superato |  |
| S02 | IN_ATTESA | superato |  |
| S03 | IN_ATTESA | superato |  |
| S04 | IN_ATTESA | superato |  |
| S05 | IN_ATTESA | superato |  |
| S06 | IN_ATTESA | superato |  |
| S07 | IN_ATTESA | superato |  |
| S08 | IN_ATTESA | superato |  |
| S09 | IN_ATTESA | superato |  |
| S10 | STORNO | superato |  |
| S11 | DUPLICATO_IGNORATO | superato |  |
| S12 | DUPLICATO_IGNORATO | superato |  |
| S13 | RIFIUTATO | superato |  |
| S14 | IN_ATTESA | superato |  |
| S15 | IN_ATTESA | superato |  |
| S16 | ARROTONDAMENTO_DA_DEFINIRE | superato | Importo CSV vuoto. File 14: 11 centesimi. |
| S17 | DATO_MANCANTE | superato |  |
| S18 | DATO_NON_VALIDO | superato |  |
| S19 | IN_ATTESA | superato |  |
| S20 | IN_ATTESA | superato |  |
| S21 | IN_ATTESA | superato |  |
| S22 | CORREGGERE_O_RIMUOVERE | superato |  |
| S23 | IN_ATTESA | superato |  |
| S24 | CORREGGERE_O_RIMUOVERE | superato |  |
| S25 | IN_ATTESA | superato |  |
| S26 | CORREGGERE_O_RIMUOVERE | superato |  |
| S27 | CORREGGERE_O_RIMUOVERE | superato |  |
| S28 | STORNO | superato |  |
| S29 | STORNO | superato |  |
| S30 | ANNULLATO | superato |  |
| S31 | STORNO | superato |  |
| S32 | NESSUNA_RIASSEGNAZIONE | superato |  |
| S33 | IN_ATTESA | superato |  |
| S34 | DATO_NON_VALIDO | superato |  |
| S35 | DATO_NON_VALIDO | superato |  |
| S36 | UN_SOLO_IMPEGNO | superato |  |
| S37 | TRASFORMA_IMPEGNO_IN_SPESA | superato |  |
| S38 | RICONCILIATO_NETTO_ZERO | superato |  |
| S39 | SOTTO_36 | superato |  |
| S40 | SCONTO_APPLICATO | superato |  |
| S41 | SCONTO_APPLICATO | superato |  |
| S42 | PUBBLICAZIONE_RESPINTA | superato |  |
| S43 | PUBBLICAZIONE_RESPINTA | superato |  |
| S44 | SCONTO_APPLICATO | superato |  |
| S45 | RIGA_PREZZO_INTERO | superato |  |
| S46 | RIMBORSO_NETTO_SCONTO | superato |  |
| S47 | DUPLICATO_IGNORATO | superato |  |
| S48 | RIMBORSO_NETTO_SCONTO | superato |  |
| S49 | RIMBORSO_PREZZO_INTERO | superato |  |
| S50 | CORREGGERE_O_RIMUOVERE | superato |  |
| S51 | SCEGLI_MODALITA | superato |  |
| S52 | SOLO_SCONTO_APPLICATO | superato |  |
| S53 | SOLO_PREMIO_SEGNALATORE | superato |  |
| S54 | CORREGGERE_O_RIMUOVERE | superato |  |
| S55 | SCONTO_APPLICATO | superato |  |
| S56 | CODICE_SCADUTO | superato |  |
| S57 | RICONFERMA_RICHIESTA | superato |  |
| S58 | NUOVA_FINESTRA | superato |  |
| S59 | RIMBORSO_TERMINI_ORIGINARI | superato |  |
| S60 | UNA_SOLA_PRENOTAZIONE | superato |  |
| S61 | PRENOTAZIONE_RILASCIATA | superato |  |
| S62 | DUPLICATO_IGNORATO | superato |  |
| S63 | SCONTO_CAMPAGNA_INDIPENDENTE | superato |  |
| S64 | COLLISIONE_RIFIUTATA | superato |  |
| S65 | TABELLA_VUOTA | superato |  |
| S66 | IN_ATTESA | superato |  |
| S67 | CODICE_NON_ANCORA_VALIDO | superato |  |
| S68 | SOVRAPPOSIZIONE_RIFIUTATA | superato |  |
| S69 | SCONTO_APPLICATO | superato |  |
| S70 | CALCOLO_PER_RIGA | superato | Sconto riga 15,86 €, pagato 106,14 €. |
| S71 | CALCOLO_PER_RIGA | superato | Sconto riga 4,88 €, pagato 56,12 €. |
| S72 | CALCOLO_PER_RIGA | superato | Sconto riga 0,73 €, pagato 23,67 €. |
| S73 | CALCOLO_PER_RIGA | superato | Premio 35,00 €. |
| S74 | CALCOLO_PER_RIGA | superato | Premio 13,50 €. |
| S75 | CALCOLO_PER_RIGA | superato | Premio 4,20 €. |
| S76 | CALCOLO_PER_RIGA | superato |  |
| S77 | CALCOLO_PER_RIGA | superato |  |
| S78 | CALCOLO_PER_RIGA | superato |  |
| S79 | MOSTRA_13_E_5_E_PROPONI_13 | superato |  |
| S80 | APPLICA_5 | superato |  |
| S81 | RIPRISTINA_RIGA | superato |  |
| S82 | APPLICA_PERCENTUALE_DI_VARIANTE | superato |  |
| S83 | RIMBORSA_VERSIONE_NOVEMBRE | superato |  |
| S84 | NON_MOSTRARE_COUPON_SCADUTO | superato |  |
| S85 | NUOVI_TASSI_27_E_7 | superato | Dicembre: fascia 27% e coupon 7% → pagato 113,46 €. |
| S86 | NUOVI_TASSI_35_E_11 | superato | Dicembre: fascia 35% e coupon 11% → pagato 54,29 €. |
| S87 | RIFIUTA_REVISIONE | superato |  |
| S88 | CONSERVA_FASCIA_APPROVATA | superato |  |
| S89 | RIFIUTA_AMBIGUITA | superato |  |
| S90 | RIPRENDI_SOLO_BASE_APPROVATA | superato |  |
| S91 | AGGIORNA_E_CHIEDI_CONFERMA | superato |  |
| S92 | RICONCILIA_CENTESIMI | superato |  |
| S93 | RISERVA_O_RIPREVENTIVA | superato |  |
| S94 | DEDUPLICA | superato |  |

