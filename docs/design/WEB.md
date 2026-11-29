# Web interface specifications

Admin desktop 1440×1024, public desktop 1440×1024 and mobile 390×844. Light mode required; desktop/tablet responsive QA. Use foundations, no extra route. All sample data synthetic. Public pages must enforce actual server visibility and never disclose private profile details from link alone.

## A01 — Connexion administrateur
Centered max 440 card, approved Concept 3 vector lockup, H1 "Administration", subtitle "Accès réservé aux personnes autorisées.", official configured sign-in control (Google baseline; no password form invented). Footer "Retour à Connect Contacts". Auth states: loading, "Accès non autorisé." with "Se déconnecter", network error retry. Server-enforced roles; successful authorized -> A02. No sign-up or role selector.

## A02 — Signalements
Sidebar 240: logo/name, active "Signalements", bottom "Se déconnecter". Header H1 "Signalements", subtitle "Traitez les signalements et protégez le réseau professionnel." Optional counters from actual backend: "En attente", "En cours", "Traités"; fixtures 8/3/21 are design samples, hide if no counts. Filters search by dossier ID/display name (if supported, otherwise ID only), Motif, Statut, Date; "Réinitialiser". Table columns "Dossier", "Profil signalé", "Motif", "Reçu le", "Statut", "Action"; pagination; "Voir le dossier" -> A03. No export or mass actions. Empty/error/loading/unauthorized. Tablet sidebar collapse to menu, table responsive; no clipped actions.

## A03 — Détail du signalement
Breadcrumb "Signalements / SIG-DEMO-001", H1 "Détail du signalement", status. Main left: report motive, submitted date, description from reporter, minimal target profile summary, currently permitted moderation evidence. Right or below: "Décision", required justification text area, "Suspendre le profil" (destructive confirmation), "Réactiver le profil" (only suspended), "Clôturer le signalement"; role enforced server-side. "Historique des actions" chronological entries actor role/label, time, action, justification; no unnecessary reporter contact data. Reusable confirmation dialog; no fake success, on save refresh state; back A02. Show conflict/error and no permission states.

## W01 — Fiche professionnelle partagée
WebHeader Connect Contacts, "Ouvrir l’application" (actual verified deep link only; placeholder in design). Centered profile card (max 680) same visual hierarchy as M06. Allowed state: only fields authorized for current viewer, permitted actions call/WhatsApp/email, "Ouvrir dans Connect Contacts"; no raw data in URL. Restricted/unauthed state: generic "Connectez-vous pour consulter cette fiche." / CTA "Ouvrir Connect Contacts"; do not show name/phone/avatar if not authorized. Unavailable/withdrawn/blocked: "Cette fiche n’est pas disponible." same neutral message; return home/app. Footer W03. QR points here; demo link uses example.invalid and no live QR. No public directory search or web signup flow.

## W02 — Demande de suppression
WebHeader, title "Demander la suppression de mon compte"; explanation of deletion and independent copies as M15; step "Identifiez-vous" via supported secure provider or verified support path (no invented inbox, no raw phone submission form). Confirm unchecked acknowledgment, primary "Demander la suppression", cancel return. Show "Votre demande a été reçue." only on actual confirmed request; design confirmation state with no promise of completion date. Show verification/reauth required, pending, failed, completed. Link "Politique de confidentialité" and support in W03. If mechanism not configured, annotate blocker outside UI; do not imply functional endpoint.

## W03 — Informations légales et assistance
WebHeader; title "Informations légales"; tabs/anchors "Confidentialité", "Conditions d’utilisation", "Assistance", "Open source". Legally reviewed text must replace design placeholder "[Texte juridique à valider avant publication]" in the relevant section. Use headings "Données et finalités", "Partage et synchronisation", "Conservation et suppression", "Vos droits", "Nous contacter"; no invented lawful basis, retention durations, address, email or registration. Assistance placeholder "[Coordonnées d’assistance à confirmer]" annotated as blocker. Open source: "Connect Contacts est créé par Ameno Kizele. L’exploitation est prévue par Monarque Group S.A.S. Le code source est disponible sous AGPL-3.0-only, avec possibilité de licence commerciale distincte." link GitHub and W02. Terms/privacy are one logical route with anchor states, not separate design count. Mobile wrap tabs to stacked menu or horizontally scroll with visible affordance. Legal text scrollable, accessible headings.


## Brand integration rule (v1.2)
All logo or wordmark placements must use the faithfully reconstructed Concept 3 native vector assets defined in BRAND-ASSETS.md, only after brand QA. The original raster is for reference only. Do not redesign the logo or use the Monarque Connect butterfly. All existing routes, content and interaction specifications remain unchanged.

## Binding v1.3 amendment
W03 includes draft official-contact and one-way sync disclosure per [OFFICIAL-CONTACTS-UX.md](OFFICIAL-CONTACTS-UX.md) and ../OFFICIAL-CONTACTS.md; legal review pending. A01–A03 unchanged.

## Finition visuelle phase 2

Le web reprend la direction `ART-DIRECTION.md` : W01 partage le même en-tête orbital que M06/M08 ; W02 garde une confirmation de suppression explicite et sobre ; W03 conserve les textes à valider et les sections légales lisibles. Aucun texte juridique réel, canal d’assistance ou numéro réel n’a été créé.

L’administration utilise des compteurs sur surfaces blanches, des lignes de tableau aérées, une navigation latérale à accent chaud et un panneau Décision délimité. Les adaptations en cartes à 768 px et les pages publiques mobiles restent conservées. Les données restent celles des fixtures du référentiel. Les dimensions et identifiants sont dans `handoff/frames.json` ; le contrôle est dans `handoff/WARM-NETWORK-QA.md`.
