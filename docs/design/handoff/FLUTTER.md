# Flutter implementation references

Suggested widget names below describe the design contract. Routes and validation come from [mobile](../MOBILE.md), [web](../WEB.md), [states](../OVERLAYS-STATES.md) and [flows](../FLOWS.md). Implement the [v1.3 amendment](../OFFICIAL-CONTACTS-UX.md) ahead of older consent wording.

| Figma component | Flutter equivalent |
| --- | --- |
| [Button](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=9-2) | FilledButton / OutlinedButton / TextButton |
| [IconButton](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=9-99) | IconButton |
| [TextField](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=9-115) | TextFormField |
| [Avatar](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=9-158) | Avatar |
| [StatusPill](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=9-167) | StatusPill |
| [FilterChip](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-63) | FilterChip |
| [SearchField](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-76) | SearchField |
| [SelectionRow](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-108) | CheckboxListTile / SwitchListTile / Radio group |
| [ContactRow](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-178) | ContactRow |
| [ProfileHeader](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-209) | ProfileHeader |
| [InfoSection](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-246) | InfoSection |
| [ContactAction](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-253) | ContactAction |
| [Banner](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-262) | Accessible status and recovery panel |
| [EmptyState](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-302) | EmptyState |
| [TopBar](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-317) | AppBar with wrapping header at large text scale |
| [NavItem](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-334) | NavItem |
| [OTPCell](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-351) | OTPCell |
| [BottomNav](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-381) | NavigationBar with three destinations |
| [OTPField](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-407) | One semantic text input with visual cells and paste/autofill |
| [PhoneField](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-472) | PhoneInput with country selector and national field |
| [Progress](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-484) | Progress |
| [Skeleton](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-500) | Skeleton |
| [Snackbar](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=12-515) | ScaffoldMessenger |
| [ProviderButton](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-202) | Platform-supported provider sign-in control |
| [SyncStatusCard](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-211) | SyncStatusCard |
| [NavRow](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-246) | NavRow |
| [WebHeader](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-265) | WebHeader |
| [AdminSidebar](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-274) | AdminSidebar |
| [LegalContent](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-288) | Scrollable article with anchors |
| [WebTableRow](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=15-291) | WebTableRow |
| [BrandAffiliationLabel](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=20-276) | BrandAffiliationLabel |
| [OfficialContactRow](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=20-281) | OfficialContactRow |
| [PermissionDisclosure](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=20-294) | PermissionDisclosure |
| [ScopeSelector](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=20-322) | Single-selection scope group |
| [PurposeConsentChoice](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=20-305) | PurposeConsentChoice |
| [Tab](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=25-337) | Tab |
| [CounterCard](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=25-342) | CounterCard |
| [ReportCard](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=25-345) | ReportCard |
| [AsyncState](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=29-4684) | AsyncState with explicit server or OS status |
| [D01 / Filtres](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1388) | App sheet or ConfirmDialog, using the documented scenario |
| [D02 / Localisation](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1439) | App sheet or ConfirmDialog, using the documented scenario |
| [D03 / Secteur](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1526) | App sheet or ConfirmDialog, using the documented scenario |
| [D04 / Images](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1635) | App sheet or ConfirmDialog, using the documented scenario |
| [D05 / Publication](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1684) | App sheet or ConfirmDialog, using the documented scenario |
| [D06 / Permission](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1895) | App sheet or ConfirmDialog, using the documented scenario |
| [D07 / Confirmation synchronisation](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-1964) | App sheet or ConfirmDialog, using the documented scenario |
| [D08 / Synchronisation en cours](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2139) | App sheet or ConfirmDialog, using the documented scenario |
| [D09 / Résultat synchronisation](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2155) | App sheet or ConfirmDialog, using the documented scenario |
| [D10 / Gestion des contacts](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2271) | App sheet or ConfirmDialog, using the documented scenario |
| [D11 / Sécurité et modération](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2392) | App sheet or ConfirmDialog, using the documented scenario |
| [D12 / Signalement et actions](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2473) | App sheet or ConfirmDialog, using the documented scenario |
| [D13 / Déconnexion](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2633) | App sheet or ConfirmDialog, using the documented scenario |
| [D14 / Identité](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2661) | App sheet or ConfirmDialog, using the documented scenario |
| [D15 / Accès aux contacts](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=28-2734) | App sheet or ConfirmDialog, using the documented scenario |

Use semantic tokens in ThemeData and a ThemeExtension for product statuses, spacing and radii. Use Inter for product typography and native provider controls where required. Preserve focus indication, French semantics, and announcements for verified results and errors. A status icon accompanies text and is decorative to assistive technology when the label carries the same meaning.

Mobile uses 390×844 reference sizes, with compact 360×800 and large 430×932 checks. Use 16 horizontal padding in compact and 20 normally. Use dynamic SafeArea/keyboard insets, scroll the body, and reserve room for sticky buttons. Maintain at least 48 logical units for actionable controls. At 200% text size allow multi-line actions and stack back and title when needed. Keep the three root destinations Annuaire, Synchronisation and Mon profil. Secondary routes return to their initiating context. Enable static feedback with reduced motion.

Admin desktop uses a 240-wide sidebar and 32 content padding. At the 768 tablet specimen, replace the table with stacked dossier cards and collapse navigation. Public pages center content up to 680 wide and stack legal tabs on narrow mobile. Reference sizes represent QA specimens, and should be exercised with actual constraint changes.

Keep consent per purpose and device. Official individual saving uses the system contact UI or a vCard. Restrict managed reads and writes to records with established ownership. A denied, limited or revoked permission leaves the account and directory accessible. Separate the preview from confirmation. Show actual operations, deduplicated counts and the combined 500 limit, and preserve exclusions. Keep official collective mode disabled for release as specified in the product document.

## Asset provenance

- Concept 3 supplied by Ameno Kizele. See [vector exports](../assets/vector/) and [brand QA](BRAND-QA.md).
- UI icons use [Lucide](https://github.com/lucide-icons/lucide), package version 1.8.0 from the design workspace, with ISC and applicable Feather MIT notices.
- Product type uses [Inter](https://github.com/rsms/inter), SIL OFL. Google and Apple sign-in marks follow their provider references: [Google Identity branding](https://developers.google.com/identity/branding-guidelines) and [Apple Sign in with Apple](https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple/).

## Warm Professional Network — contrat visuel phase 2

Cette mise à jour ajoute une couche graphique au MVP v1.3, sans nouvelles routes ni nouvelles permissions. Les correspondances détaillées et références Figma sont dans `warm-network-components.json`. Ce tableau est un contrat de réalisation proposé ; aucune liaison Code Connect publiée n’est revendiquée.

| Figma | Réalisation Flutter attendue |
| --- | --- |
| Brand/Orbital network 75:160 | Vector/SvgPicture décoratif, `ExcludeSemantics`, couleur selon le thème ; ne pas l’aplatir dans une capture d’écran. |
| ProfileHeader 12:209 | Identité en Column, nom extensible, avatar arrondi et motif ancré en haut à droite. |
| OfficialProfileHeader 81:470 | Identité officielle, nom/affiliation extensibles, initiales explicites ; aucune vérification déduite de l’affiliation. |
| CapacityMeter 84:479 | Fraction `managedCount / 500`, bornée 0–1 ; les variantes Figma sont des fixtures. Ne pas quantifier une opération inconnue. |
| WelcomeBenefit 92:674 | Row avec icône de 40 et Column de textes ; conserver le retour à la ligne et les libellés. |
| OfficialRegistryHeader 77:442 | Ligne extensible avec motif, libellé et indication facultative ; conserver ouvrir/masquer le registre. |
| ContactRow Context=ManagedPending 77:416 | Ligne compacte, métadonnée avertissement ; conserver nom, sous-titre et statut par instance. |
| EmptyState State=NoBlocked 79:453 | Illustration Protected network + titre et explication dédiés ; ne pas réutiliser les textes « aucun résultat ». |

Sur mobile 360–430 : padding des filtres 4, largeur égale des trois filtres, recherche flexible et action filtres 48 × 56. Tous les textes s’étendent verticalement. Ne pas fixer la hauteur des noms ni celle de la ligne d’affiliation. Le formulaire conserve ses 22 champs et ses règles de publication. Le menu inférieur garde trois destinations et un repère de sélection de 24 × 3.

En sombre, appliquer les variables sémantiques, avec des surfaces chaudes différenciées. Le QR reste noir sur blanc et ne prend pas le thème sombre. Préserver la marge blanche ; remplacer le QR de démonstration par un QR encodant réellement le lien autorisé. Les icônes fournisseurs et leurs règles d’usage restent spécifiques.

Le fond des overlays est #171717 à 45 %. Les bottom sheets s’ancrent en bas, les dialogues au centre ; le contenu long défile à l’intérieur. Le statut du compte et l’annuaire restent accessibles après refus, accès limité ou révocation. Les variantes collectives officielles restent conditionnelles : ne pas activer le flag ni précocher un accord pour reproduire une maquette d’exemple.

Les six SVG de marque de `../assets/vector/` restent inchangés. Six SVG supplémentaires, trois signatures en deux thèmes, sont dans `../assets/warm-network/`. Leurs exports ont été réimportés dans Figma et inspectés ; aucun élément matriciel n’y est contenu.

Limites vérifiées de la transmission : le lecteur Présentation n’a pas chargé ; les 12 parcours ne sont pas validés par une exécution complète. Les surfaces système des prototypes sont des simulations annotées. Les tests appareils, clavier, lecteur d’écran, texte à 200 %, décodage du QR réel et réponses API doivent être exécutés dans Flutter. Voir `WARM-NETWORK-QA.md`.
