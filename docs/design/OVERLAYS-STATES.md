# Interaction surfaces and required states

All overlays use component masters and semantic themes. Mobile bottom sheet for selection and long content; centered dialog for compact destructive confirmation; native OS prompts are annotated, not recreated. No irreversible action without cancel, meaningful title and explicit action. Web moderation confirmations reuse D10/D11 destructive pattern (not extra route). Variants are not independent routes.

| ID | Trigger | Title / ordered content | Actions / result |
|---|---|---|---|
| D01 | M05 | "Filtrer les professionnels"; profession, secteur, entreprise, province, ville; current selections | "Appliquer les filtres", "Réinitialiser", close -> M05 |
| D02 | M03/M10/D01 | "Choisir un pays / une province / une ville"; searchable list, parent selection, empty/error | select updates field, "Annuler"; no GPS |
| D03 | M03/M10/D01 | "Choisir un secteur"; search, single in M03, multi in sync/filter | "Confirmer", clear, cancel |
| D04 | M03 | "Photo de profil" or "Logo de l’entreprise"; choose image, current preview | "Choisir une photo", "Retirer la photo", "Annuler"; system picker, validate file |
| D05 | M07/M13 | "Prévisualiser ma fiche"; actual visible preview, unchecked listing consent and separate contact visibility/sync controls; variant "Retirer de l’annuaire ?" with effect | "Publier ma fiche" only eligible/consented; "Retirer ma fiche" on withdrawal; "Fermer" preview-only; never auto-enable sync |
| D06 | first sync | "Autoriser l’accès aux contacts"; purpose, only managed writes, no personal address-book upload; link privacy | "Continuer" -> real OS permission; "Pas maintenant" -> sync remains off, vCard fallback |
| D07 | M06/M09/M10 | "Confirmer la synchronisation"; scope, estimated additions/updates/removals only if known, count/cap, truncation notice; no unrelated records | "Synchroniser", "Annuler"; -> D08; no destructive work on nonauthoritative snapshot |
| D08 | sync running | "Synchronisation en cours"; real progress or indeterminate, current phase "Vérification des contacts" / "Mise à jour du répertoire" | "Fermer" if safe background operation supported; otherwise no fake cancel; keep state in M09 |
| D09 | sync result | "Synchronisation terminée" / "Synchronisation incomplète" / "Synchronisation impossible"; added, updated, removed, unchanged counts when confirmed; error reason | "Terminer", "Réessayer" only safe, "Voir les contacts gérés" M11 |
| D10 | M11 or destructive variants | "Retirer ce contact ?" / "Retirer tous les contacts gérés ?" / "Réintégrer ce contact ?"; explain exclusion or rejoin and local effects; variant unsaved edit discard | "Retirer et exclure", "Retirer les contacts gérés", "Réintégrer", "Quitter sans enregistrer"; "Annuler"; ownership checked |
| D11 | M06/M14 | "Bloquer ce professionnel ?" / "Débloquer ce professionnel ?"; access restriction and managed reconciliation, independent copies remain | "Bloquer" / "Débloquer", "Annuler"; server result, return appropriate route |
| D12 | M06 | "Signaler un professionnel"; radio "Faux profil", "Usurpation", "Spam ou démarchage abusif", "Autre"; optional description (required when other if product approves); no invented evidence upload | "Envoyer le signalement", "Annuler"; receipt only on success |
| D13 | M12 | "Se déconnecter ?"; separate choice "Retirer les contacts gérés de cet appareil" selected by default as recommended (user can opt out); explain if permission unavailable | "Se déconnecter", "Annuler"; clear cache and session, M01 |
| D14 | M12/M15/W02 | "Confirmez votre identité" or "Lier une méthode de connexion"; official provider buttons, collision/reauth error | provider native flow; success returns initiating action, never link solely by matching email; cancel |
| D15 | M09/M10/M11 | "Accès aux contacts indisponible"; denied/limited/revoked explanations, safe alternative | "Ouvrir les réglages", "Exporter une vCard" only when authorized/individual, "Fermer"; no permission workaround |

## State catalog
Every family uses actual server/OS state; representative frame + component variants and per-screen annotations. Do not fabricate percent/count. S19/S20 distinguish receipt from completed deletion.
| ID | State and target | Exact example copy / action |
|---|---|---|
| S01 | Loading (all data screens) | "Chargement…" skeleton/spinner, prevent duplicate action |
| S02 | No results (M05/M11/M14/A02) | "Aucun résultat." / "Réinitialiser les filtres"; M14 "Aucun professionnel bloqué." |
| S03 | Empty directory M05 | "Aucun professionnel disponible pour le moment." / "Actualiser" |
| S04 | Incomplete profile M03/M05/M07 | "Votre fiche est incomplète." / "Compléter ma fiche", show actual missing fields |
| S05 | Private profile M07/M08/M13 | "Votre fiche est privée." / "Gérer la visibilité" |
| S06 | Suspended owner M07 | "Votre fiche est suspendue." / "Contacter l’assistance"; viewer sees S18 |
| S07 | Phone unverified M03/M04/M07/M13 | "Numéro non vérifié." / "Vérifier mon numéro" |
| S08 | Incorrect/expired SMS M04 | "Code incorrect ou expiré." / "Réessayer" / resend after cooldown |
| S09 | Network/error all relevant | "Connexion indisponible. Réessayez." cached data only if safe, label "Dernière mise à jour…"; no false success |
| S10 | Permission denied/revoked M09/M10/M11 | "Accès aux contacts refusé." / D15 |
| S11 | Limited iOS permission | "Accès limité aux contacts." / "Gérer les autorisations"; do not claim automatic sync supported |
| S12 | Sync off/paused M09 | "Synchronisation désactivée" / "Activer la synchronisation"; paused / "Reprendre" |
| S13 | Sync running M09/D08 | "Synchronisation en cours…" real phase/progress |
| S14 | Sync success M09/D09 | "Synchronisation terminée." confirmed counts |
| S15 | Partial apply M09/M11/D09 | "Synchronisation incomplète. Certaines opérations restent à effectuer." / safe resume |
| S16 | Sync failure M09/D09 | "Synchronisation impossible. Aucun résultat confirmé." / "Réessayer"; if known partial, use S15 |
| S17 | Cap reached M09/M10/D07 | "Limite de 500 contacts atteinte." / "Modifier mon réseau"; subset explicitly shown |
| S18 | Inaccessible M06/W01 | "Cette fiche n’est pas disponible." / return; no sensitive reason |
| S19 | Deletion pending M15/W02 | "Suppression en cours…" or "Votre demande a été reçue." only confirmed; disable duplicate |
| S20 | Deletion completed M15/W02 | "Votre compte a été supprimé." / "Retour à la connexion" only server-confirmed |

Additional component-level variants: disabled/focus/error/form invalid, auth role denied, SMS send blocked/rate limit, account linking conflict, QR copied, report receipt, moderation conflict, offline cache expired, consent pending. Use existing families (no new route). All destructive actions must recheck authorization at execution, not just design-time.

## Binding v1.3 amendment
Extend D06/D07/D09/D10/D15 and existing S09–S17 per [OFFICIAL-CONTACTS-UX.md](OFFICIAL-CONTACTS-UX.md). Permission denied/limited/revoked never blocks directory/account. Official group mode conditional, not default. Reuse existing families.
