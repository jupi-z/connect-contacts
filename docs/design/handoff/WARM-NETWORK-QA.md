# Contrôle de la direction Warm Professional Network

Date : 29 novembre 2026. Base Git : `db6406f9a3d529fd016357e460603857284a1a58`. [Figma](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5) · [Comparaisons](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=90-135) · [Réimport SVG](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=108-287). Aucun score esthétique arbitraire n’est attribué. Le résultat se juge sur ces planches et les maquettes.

## Contrôles réellement exécutés

| Contrôle | Résultat et périmètre |
| --- | --- |
| Référence antérieure | Onze pages archivées ; 3 412 références d’instances remappées vers les composants archivés lors de la sauvegarde. |
| Maquettes principales | 39/39 identifiants et dimensions conservés. |
| Variantes obligatoires v1.3 | 16/16 identifiants présents. |
| Inventaire actif | 639 frames d’interface dans les sections des pages mobile, états, administration, public et prototype. Les archives/composants/annotations sont exclus de ce nombre. |
| Chevauchements de canvas | 0 parmi les sections de premier niveau et leurs frames/composants voisins et les variantes des component sets, sur 24 pages. Les 29 chevauchements signalés auparavant sont éliminés dans cette organisation. Ce résultat ne prétend pas tester tous les pixels à l’intérieur d’une interface. |
| Cibles tactiles | 2 510 instances de familles interactives contrôlées : aucune largeur ni hauteur inférieure à 48 px (tolérance de calcul 0,5). |
| Géométrie horizontale | 30 610 boîtes de calques visibles contrôlées dans les 639 interfaces ; aucun débordement horizontal involontaire détecté, hors motifs et viewports de filtres explicitement exclus. |
| Polices | 8 838 calques texte parcourus dans le périmètre actif : aucune police manquante. Inter et Roboto fournisseur. |
| Interactions natives | 1 209 nœuds réactifs/actions ; 969 destinations explicites, aucune destination manquante ; aucune action détectée sur une instance désactivée ; aucune réaction sur un ID virtuel d’instance. |
| Capacité | Contrôle des 35 instances SyncStatusCard et de la valeur Cap associée ; vérification visuelle de 248/500. Les nombres sont des fixtures, pas un résultat réel. |
| Contraste des tokens | 42 paires de texte sélectionnées en deux thèmes calculées ; minimum 5.11:1 ; 0 échec au seuil 4,5. Voir `warm-network-contrast.json`. N’équivaut pas à une certification WCAG complète. |
| SVG supplémentaires | Six véritables SVG exportés, analysés XML, sans image matricielle, réimportés et inspectés en clair/sombre. Les six SVG du logo n’ont pas été remplacés. |
| Direction | Trois explorations sur M05/M06/M09 examinées ; A — Orbite éditoriale appliquée au produit. B/C demeurent exclusivement dans l’atelier. |

## Revue visuelle et corrections

Les 39 maquettes principales ont été examinées à des échelles de rendu d’environ 65–100 %. Les 29 sections de States & Overlays, les sections de composants, les variantes web et les sections d’interface du prototype ont été examinées en planches d’ensemble (environ 25–50 %), avec des reprises rapprochées sur les anomalies. La liste exacte des sections examinées dans cette reprise est dans `warm-network-qa-evidence.json`. Une vue d’ensemble ne permet pas d’attester la lecture de chaque texte à 100 %, ni de voir tout le contenu hors viewport.

Corrections constatées puis revérifiées : filtre Ville et action filtres séparés ; « Profession » sur une ligne à 360 px ; retour des textes Name/Subtitle/Metadata sur ManagedPending ; retour du titre et de l’explication NoBlocked ; initiales/affiliations exactes des cinq contacts officiels sur 199 instances ; nom long officiel et affiliation sur largeur flexible ; illustration sombre lisible ; QR visible dans sa marge blanche ; jauge proportionnelle ; fonds sémantiques rafraîchis ; scrim à 45 % ; panneaux Décision délimités ; couverture réorganisée pour rendre les deux aperçus visibles.

Des cas de mise en page à 200 %, contenus longs et clavier sont présents et ont été examinés dans leurs frames de démonstration. Cela ne constitue pas un test de zoom dynamique sur un appareil ni une vérification de tous les contenus défilants.

## Vérifications non exécutées ou non validées

- **12 parcours en mode Présentation : non exécutés de bout en bout.** Tentative via le navigateur disponible : le lecteur du point de départ P01 est resté sur « Loading ». Le contrôle du graphe et la revue des frames ne remplacent pas cette exécution. Les timings, animations, retours, scrolls, fermeture par le fond et empilements d’overlays restent à tester dans le lecteur.
- Les 254 frames du prototype sont des scènes statiques reliées ; les fournisseurs, permissions, opérations système, SMS et résultats serveur sont des simulations annotées, pas des comportements techniques validés.
- Aucun test Flutter exécuté, aucun test réel iOS/Android, aucun parcours au lecteur d’écran ou au clavier réel ; pas de certification d’accessibilité ni de résultat garanti des stores.
- Pas de scan du QR avec téléphone ni de décodage de données réelles. Le code de maquette demeure un spécimen ; sa lisibilité géométrique ne valide pas une destination réelle.
- La reconstruction et la superposition du logo ont été consignées en phase 1 dans `BRAND-QA.md`. Cette phase 2 préserve les fichiers et composants de marque ; elle ne revendique pas une nouvelle reconstruction ni une nouvelle campagne de superposition.
- Les textes juridiques, le canal d’assistance et les coordonnées officielles autorisées restent les éléments à confirmer du référentiel. Aucune information réelle n’a été inventée pour remplir ces emplacements.

## Pièces de contrôle

`warm-network-qa-evidence.json` : relevés de structure et limites. `warm-network-inventory.json` : 639 IDs et dimensions. `warm-network-components.json` : références et contrats Flutter. `warm-network-contrast.json` : calculs. `frames.json` : interfaces canoniques et variantes. Les pages d’archives et l’atelier ne doivent pas être intégrés comme routes supplémentaires.
