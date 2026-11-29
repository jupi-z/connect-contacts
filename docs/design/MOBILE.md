# Mobile screen specification (15 logical screens)

Common: use FOUNDATIONS, fixtures in FIXTURES, exact French titles below. Scrollable body, top bar and safe area; bottom navigation only on M05/M09/M07 roots. Secondary screens use back. Primary CTA at end of body or sticky when long form (keyboard safe). Use no extra routes unless explicitly approved. Each required state is defined in OVERLAYS-STATES. Authentication provider chooser, OS share, settings, camera/gallery and SMS autofill are native/system surfaces.

## M01 — Connexion (auth root)
Vertical centered mark + wordmark, H1 "Les bonnes personnes, à portée de main.", body "Créez votre fiche professionnelle, découvrez des professionnels et gardez vos contacts à jour." Bottom stack: "Continuer avec Google" (official branding), "Continuer avec Apple" on iOS where supported, text links "Conditions d’utilisation" and "Politique de confidentialité" -> W03. Caption "Connect Contacts • Un projet open source". No separate signup, email/password, or social feed. Successful new user -> M02; existing -> M05 or resume incomplete setup; failure inline "Connexion impossible. Réessayez." Loading button; native account chooser. Sign-in buttons do not imply auto consent. States S01/S09.

## M02 — Bienvenue (first login only)
Back to sign-out confirmation; title "Bienvenue sur Connect Contacts". Three rows with icon, title and body: "Créez votre fiche" / "Présentez votre activité et vos coordonnées professionnelles."; "Découvrez des professionnels" / "Recherchez les personnes qui ont choisi de rejoindre l’annuaire."; "Gardez vos contacts à jour" / "Choisissez les fiches à synchroniser avec votre téléphone." Privacy info card "Votre fiche est privée par défaut. Vous choisissez ce que vous partagez. Nous n’importons pas votre répertoire personnel." Link "En savoir plus" -> W03. CTA "Créer ma fiche" -> M03. Secondary "Plus tard" -> M05 with profile completion banner. No OS prompt without a relevant choice and disclosure. Add first-session setup step as specified in OFFICIAL-CONTACTS-UX.md; optional choices and skip always available.

## M03 — Ma fiche (create/edit)
Top title "Créer ma fiche" or "Modifier ma fiche". Photo 88, action "Ajouter une photo" / "Modifier la photo" -> D04. Single scrollable form with headings and collapsible optional sections (required sections open). Required marked * and explanation "Les champs marqués d’un * sont nécessaires pour publier votre fiche." Exactly 22 fields including photo:
1 Photo (optional); 2 Prénom*; 3 Nom*; 4 Postnom; 5 Nom d’affichage; 6 Profession ou fonction*; 7 Secteur d’activité* (D03 single choice); 8 Entreprise ou organisation; 9 Poste dans l’entreprise; 10 Logo de l’entreprise (D04); 11 Présentation professionnelle (multiline); 12 Services et compétences (tags or multiline, no search service dependency); 13 Téléphone professionnel* (PhoneField, status, CTA "Vérifier mon numéro" -> M04); 14 WhatsApp; 15 E-mail professionnel; 16 Pays*; 17 Province*; 18 Ville* (D02 linked selectors); 19 Adresse professionnelle (not residential); 20 Site internet; 21 LinkedIn; 22 Autres liens professionnels (optional validated URL list). Groups Identité / Activité / Coordonnées / Localisation / Présence numérique. Country DRC proposed, no automatic geolocation. Seven required fields: first name, family name, role, sector, phone verified, country, province, city = eight actually; use **8 required**, 14 optional. Correct earlier conversational miscount of 7. No publication until complete and verified. Validate nonempty required fields, email/URL format, phone format and server limits; do not invent unsupported constraints. CTA "Enregistrer le brouillon" creation, "Enregistrer" edit -> M07; optional next "Vérifier mon numéro" -> M04. Unsaved exit confirmation via reusable dialog. Saving edits must not auto-enable visibility; changed phone invalidates verification and hides/restricts publication until reverified. S01/S04/S07/S09.

## M04 — Vérifier mon numéro
Same logical route two stages: entry and OTP. Header shield icon, H1 "Vérifiez votre numéro professionnel". Entry: country code +243 default, PhoneField, helper "Un code de vérification vous sera envoyé par SMS. Votre numéro ne sera pas partagé sans votre accord." Link to privacy / phone provider disclosure; CTA "Envoyer le code"; explicit send. OTP: masked destination, "Saisissez le code reçu par SMS.", accessible OTPField (six-digit visual example; actual provider behavior verified), "Vérifier", "Renvoyer le code" with provider cooldown display, "Modifier le numéro". Success -> return M03/M07; failure "Code incorrect ou expiré. Réessayez." Separate network/rate-limit error. No fake verification if service unavailable. S01/S07/S08/S09.

## M05 — Annuaire (default home)
Top bar "Annuaire" + settings shortcut M12. If incomplete, banner "Complétez votre fiche pour la publier." action M03. SearchField "Nom, métier ou entreprise"; chip row "Profession", "Secteur", "Ville", trailing filters (D01 contains province too). Body header "Professionnels" with count only if reliable; paginated ContactRow list with fixtures. Tap row -> M06, trailing sync action available only if permitted; -> D06/D07 first time or individual selection. Pull refresh, load more, clear query; no exact location or contacts access. Nav Annuaire selected. S01/S02/S03/S04/S09/S18.

## M06 — Fiche professionnelle (viewer)
Back + title "Fiche professionnelle" + overflow "Partager la fiche", "Exporter le contact", "Bloquer", "Signaler" (only applicable actions). ProfileHeader; contact actions "Appeler", "WhatsApp", "E-mail" only for authorized visible fields; CTA "Synchroniser ce contact" or "Contact synchronisé" -> D06/D07/M11 as appropriate. Sections "À propos", "Services et compétences", "Coordonnées", "Localisation", "Liens professionnels" in order, omit absent/private data. No inference of hidden phone. Share permitted link using native sheet, vCard only authorized fields, never public raw PII in QR. Block D11/report D12. S01/S09/S18; suspended/private viewed by others shows neutral inaccessible message, not status reason.

## M07 — Mon profil (tab root)
Top title "Mon profil", settings M12. ProfileHeader owner, progress "Fiche à compléter" with missing required fields (show computed count of required only, e.g. "6 sur 8 champs requis"), status "Privée" / "Publiée" / "Suspendue"; phone verified label. CTAs "Modifier ma fiche" -> M03, "Partager ma fiche" -> M08, publication action "Publier ma fiche" -> D05 only if complete/verified; if published "Retirer de l’annuaire" -> D05 withdrawal confirmation. "Prévisualiser ma fiche" -> D05 read-only preview. Display owner fields in sections with eye/visibility status, no fake public view. Link "Confidentialité" -> M13. S04/S05/S06/S07/S09. Nav Mon profil selected.

## M08 — Partager ma fiche
Back; H1 "Votre carte professionnelle"; ProfileHeader compact, QR in 220×220 white square with adequate quiet zone, label "Scannez ce code pour consulter ma fiche." Use synthetic nonfunctional QR illustration explicitly labeled "QR de démonstration" in Figma; no raw phone or actual live URL. Show link as example.invalid/contact/demo, "Copier le lien", "Partager le lien", "Exporter ma fiche (vCard)" subject to allowed fields; native share; success snackbar "Lien copié". Private profile state: "Votre fiche est privée. Publiez-la pour permettre aux autres membres de la consulter." action M07/D05, no misleading public preview. W01 authorization always applies.

## M09 — Synchronisation (tab root)
Title "Synchronisation", settings. Status card: icon, "Synchronisation désactivée" / "Active" / "En pause", managed count (e.g. "248 contacts gérés"), cap "248 / 500", latest success "Dernière mise à jour : 28 nov., 09:15" or "Jamais", scope "Lubumbashi", latest result summary if present. Primary "Activer la synchronisation" -> M10/D06 or "Synchroniser maintenant" -> D07/D08/D09; secondary "Mettre en pause" / "Reprendre". Rows "Configurer mon réseau" -> M10, "Contacts gérés" -> M11; info "Seuls les contacts ajoutés par Connect Contacts sont gérés. Les mises à jour en arrière-plan dépendent du téléphone." No guaranteed instant sync. S09–S17. Nav Synchronisation selected.

## M10 — Configuration de la synchronisation
Back; title "Configurer mon réseau"; explanatory text "Choisissez les professionnels à ajouter à votre répertoire." Radio options "Sélection manuelle" (selected contacts from M05/M06), "Par ville" (D02), "Par secteur" (D03 multi), "Tous les profils autorisés" (explicit warning capped). One primary mode, no intersection invented; excluded/self never included. Preview "Contacts éligibles : 248" or "Estimation indisponible"; "Maximum : 500 contacts par appareil"; if above cap display server-authoritative subset estimate and truncation notice, not arbitrary guarantee. "Vous pourrez mettre en pause ou retirer les contacts gérés à tout moment." CTA "Confirmer mon choix" -> D06 if needed, D07 then D08; cancel preserves prior scope. If permission limited, show what can safely be done; if unavailable allow individual export only and explicitly say automatic sync unavailable. S09/S10/S11/S17.

## M11 — Contacts gérés
Back; title "Contacts gérés"; summary "248 contacts gérés"; segmented tabs "Synchronisés" / "Exclus"; local search "Rechercher un contact"; list only app-managed mappings (never user's entire address book), row name, profession, sync status "Synchronisé" / "À actualiser" / "Action requise"; overflow "Voir la fiche", "Retirer et exclure" -> D10; excluded tab "Réintégrer" -> D10 confirm, next authorized reconciliation. Bottom or overflow "Retirer tous les contacts gérés" -> D10 destructive; no unmanaged deletions. Clarify offline removal limitations. S02/S09/S10/S15/S16.

## M12 — Paramètres
Back; title "Paramètres". Sections: "Compte" (masked professional number/verification -> M04; methods Google/Apple -> D14; no unverified identity merge); "Confidentialité" -> M13, "Professionnels bloqués" -> M14; "Assistance" (W03 support section), "Conditions d’utilisation", "Politique de confidentialité" -> W03; "À propos" (version placeholder, "Créé par Ameno Kizele", "Exploitation prévue : Monarque Group S.A.S.", "Licence : AGPL-3.0-only", link "Code source sur GitHub" https://github.com/jupi-z/connect-contacts); "Se déconnecter" -> D13; "Supprimer mon compte" -> M15. Do not add a theme setting route; follow system theme (light/dark modes). S09.

## M13 — Confidentialité
Back; title "Confidentialité et visibilité". Intro "Vous décidez quelles informations les autres membres peuvent consulter." Switch "Afficher ma fiche dans l’annuaire" default off (enable only complete verified, D05). Section "Coordonnées partagées": "Téléphone professionnel", "WhatsApp", "E-mail professionnel", "Adresse professionnelle" individually off by default; optional links/other contact fields expose only when authorized. Separate switch "Autoriser la synchronisation de ma fiche" default off, requires listing and appropriate shared fields; explain prerequisites and no permission bypass. "Les personnes qui enregistrent vos coordonnées peuvent en conserver une copie. Retirer votre accord ne supprime pas les copies enregistrées en dehors de Connect Contacts." Button "Prévisualiser ma fiche" -> D05. "Enregistrer mes choix" -> confirmation/status; withdrawal hides immediately server-side when online; offline cannot falsely confirm, show pending/error. M13 controls sharing TO others; M10 controls receiving FROM others. S05/S07/S09.

## M14 — Professionnels bloqués
Back; title "Professionnels bloqués"; intro "Les restrictions d’accès s’appliquent aux profils bloqués." Minimal row name/initials and date, action "Débloquer" -> reusable D11 variant. Empty "Aucun professionnel bloqué." Server-confirmed actions; no hidden PII. S02/S09.

## M15 — Supprimer mon compte
Back; title "Supprimer mon compte"; danger icon; H1 "Cette action est définitive."; bullets "Votre fiche sera retirée de l’annuaire.", "Vos données seront supprimées selon la politique de conservation applicable.", "Les contacts gérés sur cet appareil seront retirés si les autorisations le permettent." Explain independent copies cannot be recalled, offline data cleanup may be delayed. Link W03. Explicit unchecked confirmation "Je comprends les conséquences de la suppression." CTA destructive "Supprimer mon compte" -> D14 reauthentication -> pending state -> success M01 or error with retry. Secondary "Conserver mon compte" -> M12. No deletion until confirmation/auth; no fake success. S09/S19/S20.


## Brand integration rule (v1.2)
All logo or wordmark placements must use the faithfully reconstructed Concept 3 native vector assets defined in BRAND-ASSETS.md, only after brand QA. The original raster is for reference only. Do not redesign the logo or use the Monarque Connect butterfly. All existing routes, content and interaction specifications remain unchanged.

## Binding v1.3 amendment
Apply [OFFICIAL-CONTACTS-UX.md](OFFICIAL-CONTACTS-UX.md) to M02/M05/M06/M09/M10/M11/M13. Where earlier copy differs, amendment wins. No forced permission, no hidden official contact writes.

## Finition visuelle phase 2 — sans changement des règles MVP v1.3

| Route | Évolution |
| --- | --- |
| M01 | Composition d’accueil, réseau de deux fiches vectorielles, actions fournisseurs conservées. |
| M02 | Trois bénéfices via WelcomeBenefit ; registre compact à cinq entrées dans la configuration ; choix facultatifs indépendants. |
| M03 | Groupes de champs sur surfaces distinctes ; champs et validation du référentiel conservés. |
| M04 | Alignement inférieur des champs d’indicatif et de numéro, statut distinct de la vérification. |
| M05 | Recherche et action filtres sur une ligne ; trois filtres lisibles à 360 px ; registre reconnaissable ; liste dense. |
| M06 | En-tête d’identité et orbite discrète ; en-tête officiel sans badge de vérification. |
| M07 | Carte personnelle, statut de publication et complétude hiérarchisés. |
| M08 | Carte professionnelle compacte, QR sur blanc, partage dans une zone d’actions persistante. |
| M09 | Nombre géré 32/36, capacité proportionnelle, orbite de synchronisation et distinction des états. |
| M10 | Le mode manuel indique explicitement que les 248 contacts sont éligibles dans l’annuaire, avant la sélection des fiches. |
| M11 | « À actualiser » utilise Context=ManagedPending et le ton avertissement ; autres statuts conservés. |
| M12 | Paramètres regroupés par surfaces et sections. |
| M13 | Visibilité/coordonnées personnelles séparées du répertoire de l’appareil et de la partie officielle conditionnelle. |
| M14 | Illustration carnet + protection ; titre et explication spécifiques aux professionnels bloqués. |
| M15 | Confirmation explicite, conséquences lisibles, actions destructives distinctes. |

Ces règles s’appliquent aux deux thèmes, aux variantes et aux copies de prototype. Les identifiants canoniques sont conservés dans `handoff/frames.json`. La synchronisation officielle collective reste conditionnelle et OFF par défaut. Voir `ART-DIRECTION.md` et `handoff/warm-network-components.json`.
