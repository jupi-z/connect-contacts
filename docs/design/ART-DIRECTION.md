# Warm Professional Network — direction artistique phase 2

Référentiel fonctionnel : MVP v1.3. Mise à jour visuelle du 29 novembre 2026 dans le [fichier existant](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5). Cette direction remplace les anciennes règles de composition lorsqu’elles divergent ; elle ne modifie pas les fonctions, les consentements, les routes ni l’architecture technique.

## Décision et preuves

La direction retenue est **A — Orbite éditoriale**. Les trois explorations de M05, M06 et M09 restent dans l’[atelier](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=75-152) pour documenter le choix. B — Carnet structuré privilégiait les contours et une grille plus stricte ; C — Carte manifeste donnait trop de poids à la carte sombre. A combine une liste dense, une identité professionnelle chaleureuse et une carte de synchronisation lisible. Une seule direction est utilisée dans le produit.

[Planche de direction](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=75-170) · [Six paires avant/après](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=90-135) · [Réimport SVG clair/sombre](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=108-287). Les onze pages « Archive v1.3 avant DA » préservent la référence antérieure avec leurs composants archivés ; ce sont des archives, pas des variantes à intégrer.

## Signature

Deux fiches arrondies superposées, une orbite ouverte et des nœuds reprennent la géométrie du concept 3. Le motif reste distinct du logo, dont les six SVG ne sont pas remplacés. La signature est placée dans l’accueil, l’en-tête professionnel, la carte de synchronisation et la ligne du registre officiel. Un seul accent orbital par zone stratégique. Opacité atténuée derrière l’identité ; aucune information ne dépend du motif.

Les états vides utilisent une même illustration de carnet relié à une orbite. L’état sans professionnel bloqué ajoute un bouclier. Les traits du personnage et du carnet utilisent l’encre `brand/on-accent` sur l’accent jaune pour rester lisibles en sombre. Les opérations en cours utilisent le motif orbital sans pourcentage inventé.

## Couleurs et surfaces

Palette et variables primitives/sémantiques officielles conservées. Fond produit `bg/subtle`, champs `bg/canvas`, groupes et fenêtres `bg/surface`, identité et statut stratégique `bg/selected`. Clair : neutres chauds, surface blanche et accent orange brun. Sombre : fond anthracite chaud, surfaces distinctes, accent ambre. Les statuts utilisent exclusivement les tons sémantiques succès, avertissement et erreur.

Aucun dégradé d’interface ajouté. Les dégradés du logo restent réservés à la marque. Aucun effet de verre ni ombre décorative. Séparateurs subtils pour les groupes ; bordures interactives en `text/muted` ou `focus/ring`. Fond d’atténuation des fenêtres : primitive #171717 à 45 %.

## Typographie et rythme

Inter conservée ; Roboto reste réservé au bouton Google. Deux styles ajoutés : `Identity / Name` 28/32 Semi Bold, approche −2 % ; `Data / Managed count` 32/36 Semi Bold, approche −3 %. Titres principaux 24/32, sections 16/24, contenu 16/24 ou 14/20, métadonnées 12/16. Nom et nombre géré constituent les points focaux de M06 et M09.

Cartes de marque : rayon 16, padding 20 ; boutons : rayon 12, hauteur minimale 52 ; avatars : coins 16. Lignes annuaire : minimum 88 ; lignes officielles : minimum 72. Filtres : minimum 48, padding horizontal 4 pour maintenir « Profession » sur une ligne à 360 px. Les trois destinations de navigation restent Annuaire, Synchronisation et Mon profil ; la destination active porte un repère court au-dessus de l’icône et son libellé.

## Contraintes de réalisation

Auto Layout, textes éditables et vecteurs natifs. Motifs exclus de l’arbre sémantique Flutter. Les contenus restent défilants, les actions persistantes séparées du viewport. Le QR de maquette conserve son fond blanc et sa marge ; le QR réel sera généré depuis le lien réel. Les chiffres de démonstration ne sont jamais des résultats de production. Voir [contrats Flutter](handoff/FLUTTER.md) et [rapport de contrôle](handoff/WARM-NETWORK-QA.md).
