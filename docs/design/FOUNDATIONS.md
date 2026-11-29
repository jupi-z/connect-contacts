# Design foundations — reference baseline

## Direction
A calm, high-trust professional utility: white space, crisp typography, flat surfaces, minimal separators, one primary action per screen. No gradients, decorative glass, excessive shadows, gratuitous illustrations or social-media visual language. The owner approved Connect Contacts Concept 3. Reconstruct the complete approved logo as SVG and native vectors before any product use; follow [BRAND-ASSETS.md](BRAND-ASSETS.md). Brand gradients are allowed only inside logo assets. Inter remains the UI typeface, not an automatic substitute for the logo wordmark. Do not use the Monarque Connect butterfly as the product logo. No proprietary third-party marks except approved Google/Apple sign-in assets per vendor branding rules.

## Brand reference and palette (v1.1 — owner-supplied Monarque Connect logo)
The owner supplied the Monarque Connect butterfly/circuit logo in the design discussion on 2026-11-28 and directed use of its palette. Representative sampled chromatic clusters from the provided PNG: orange #FC8707, golden yellow #FECF04, red-orange #FE3401, red #F51907, green #598E12. Near-black #151515 is an approximate neutral. These are reference samples, not an official brand standards sheet; the source contains gradients. Use the original brand colors for small accent/brand assets, not as the default UI foreground. The original logo image itself has not been added to Git; request the approved asset from the owner if needed. The Connect Contacts logo is the approved Concept 3 (address book + orbit); the original reference must be available before its mandatory vector reconstruction. See BRAND-ASSETS.md. Do not use temporary branding as a final asset.

**Visual rule:** warm white/stone neutrals and near-black surfaces dominate. Burnt orange is the only primary interaction hue in light mode; amber-orange in dark mode. Gold is a restrained brand accent with dark text, never yellow text on white. Green is reserved for positive states; red for destructive/error states. Amber warnings use icon + explicit copy distinct from primary action. No blue accent remains from earlier conceptual previews. Provider logos retain their required branding. Do not reproduce the logo's full gradients throughout the UI, assign one bright color per tab, or use saturated rainbow cards. Maintain the earlier minimal, professional direction. Use a single warm active navigation indicator and primary CTA. For avatars use warm subtle neutrals, not multicolor decoration.

## Variables (hex)
| Semantic | Light | Dark |
|---|---|---|
| bg/canvas | #FFFFFF | #171717 |
| bg/subtle | #FAFAF9 | #1C1917 |
| bg/surface | #FFFFFF | #292524 |
| bg/selected | #FFF7ED | #422A17 |
| text/primary | #171717 | #FAFAF9 |
| text/secondary | #44403C | #D6D3D1 |
| text/muted | #57534E | #A8A29E |
| border/default | #A8A29E | #78716C |
| border/subtle | #E7E5E4 | #44403C |
| action/primary | #B54708 | #FFB547 |
| action/on-primary | #FFFFFF | #171717 |
| action/pressed | #9A3412 | #FFD080 |
| focus/ring | #B54708 | #FFB547 |
| brand/accent | #FECF04 | #FECF04 |
| brand/on-accent | #171717 | #171717 |
| status/success | #3F6212 | #BEF264 |
| status/warning | #92400E | #FCD34D |
| status/error | #B91C1C | #FCA5A5 |
| status/success-bg | #F7FEE7 | #273617 |
| status/warning-bg | #FFFBEB | #422A12 |
| status/error-bg | #FEF2F2 | #451C24 |
| action/destructive | #B91C1C | #B91C1C |
| action/on-destructive | #FFFFFF | #FFFFFF |

The canonical palette is also available in [COLOR-TOKENS.json](COLOR-TOKENS.json). Bind all Figma components and both modes to semantic variables. Primary button contrast calculated using WCAG relative luminance: light #FFFFFF on #B54708 = 5.43:1; dark #171717 on #FFB547 = 10.20:1. These are calculated pair checks, not a full accessibility audit. Verify every foreground/background pairing (WCAG AA target 4.5:1 normal, 3:1 large and applicable nontext indicators); adjust semantic tokens consistently if needed. Avoid relying on subtle borders alone for identifying inputs; ensure a compliant boundary or other visual cue. Disabled state: muted text and subtle fill, not color alone. Focus visible. Status always text + icon. Reference: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html

## Typography and dimensions
Inter (verify availability and license; system sans fallback only if unavailable, document). Display 32/40 semibold; H1 24/32 semibold; H2 20/28 semibold; H3 16/24 semibold; body 16/24 regular; body-sm 14/20; label 14/20 medium; caption 12/16 (never essential instruction in tiny text); button 16/24 semibold. No body copy below 14. Numbers tabular where useful. French accents, case sentence, no all caps except short metadata. Allow text scale 200% without obscuring actions; labels wrap.

Spacing tokens 4,8,12,16,20,24,32,40,48,64. Radius 8 inputs/buttons, 12 cards/sheets, 16 large surfaces, 999 pill/avatar. Borders 1 px, focus 2 px. Icons outline 24/20/16 with consistent ~1.75–2 stroke, e.g. Lucide if licensed and documented; use approved platform auth logos. Touch target >=48×48 logical units, even if icon smaller. Input min 56 height; primary button min 48 height; list row min 72, avatar 44, profile hero avatar 88. Tab bar content height 64 plus safe area; top bar 56 plus safe area. Main horizontal padding 20, compact 16, max content width 600 on wide mobile. Respect real safe-area insets and keyboard; do not hardcode status-bar height in app. Scrollable content, sticky bottom actions only when appropriate, bottom padding enough to avoid obscured content. No fixed heights for multiline text.

Frames: mobile 390×844; compact 360×800; large 430×932; web 1440×1024, tablet 768×1024. Desktop 12-column 80 margin, 24 gutter; main admin area flexible with 240 sidebar, 32 padding; public content max 680, centered. Mobile 4-col margin 20 gutter 12; use layout auto instead of forcing columns for lists. No horizontal scroll mobile except intentionally scrollable chips.

## Master components
| Name | Anatomy / variants |
|---|---|
| Button | primary/secondary/tertiary/destructive, leading/trailing icon optional, default/pressed/focused/disabled/loading; spinner and stable label width |
| IconButton | 48 target, tooltip/accessibility label, states |
| TextField | label, value/placeholder, optional prefix/suffix, helper/error, required marker, focus/filled/disabled/error |
| PhoneField | country selector, national input, formatted example, error; verification status separate |
| OTPField | single accessible code input visually six cells, paste/autofill, invalid/expired/loading |
| SearchField | search icon, clear, hint, focus/query/loading |
| FilterChip | label/count, selected/unselected/disabled, dropdown icon |
| SelectionRow | radio/checkbox/switch with title, help, disabled reason, full row target |
| Avatar | initials/approved photo/placeholder, sizes 32/44/64/88, no real users in fixtures |
| ContactRow | avatar, name, function/company, city, optional phone-verification text, status and trailing action; no raw phone on directory list |
| ProfileHeader | avatar, name, role/company, location, verification label; owner/viewer variants |
| ContactAction | call, WhatsApp, email, sync; omit unavailable action or explain restriction; accessible text |
| InfoSection | heading, value/text/list, hidden/missing variant; omit private fields in viewer |
| StatusPill | private/published/suspended/verified/not verified/synced/paused, text+icon |
| Progress | indeterminate/determinate (only if actual count), error/complete; no invented percentages |
| Banner | neutral/info/success/warning/error, retry/dismiss optional |
| EmptyState | icon, title, short explanation, optional action |
| Skeleton | static in reduced motion, list/card variants |
| TopBar | title, back or settings, optional action; accessible labels |
| BottomNav | Annuaire (contact-round), Synchronisation (refresh-cw), Mon profil (user-round), active icon+label |
| BottomSheet / Dialog | title, body, primary/secondary action, destructive variant, scroll/safe area; focus trap for web |
| Toast / Snackbar | short status + retry if meaningful, screen-reader announcement; not sole source for errors |
| WebTable | responsive columns, header, pagination, empty/error, selected row |
| AdminSidebar / WebHeader | brand, active route, sign-out; mobile collapse, no extra navigation |
| LegalContent | tabs, headings, readable paragraph style, placeholder marker in design only |

Use Auto Layout and Fill/Hug constraints, variants and properties. Make each text label editable. Separate primitive vs semantic color variables; no unbound custom colors. Do not turn every list item into a card; use dividers. Use native OS permission and share surfaces, native provider branding. Respect platform-specific back gestures and dynamic safe areas.

## Évolution visuelle — Warm Professional Network

La [direction artistique phase 2](ART-DIRECTION.md) décrit la composition retenue et prévaut sur les anciennes règles visuelles divergentes. Les collections, leurs modes et leurs valeurs chromatiques restent inchangés. `handoff/tokens.json` ajoute les styles `Identity / Name` (28/32, Inter Semi Bold, −2 %) et `Data / Managed count` (32/36, Inter Semi Bold, −3 %) ainsi que les règles de dimensions des composants.

Les en-têtes stratégiques utilisent `bg/selected`, les groupes de formulaire et paramètres `bg/surface`, le fond produit `bg/subtle`. Les motifs restent décoratifs. Boutons min. 52, autres cibles min. 48, avatars rayon 16, filtres padding horizontal 4. La jauge exprime la capacité réelle, pas l’avancement d’une opération. Les SVG supplémentaires sont dans `assets/warm-network/` ; les six SVG du logo dans `assets/vector/` sont conservés.
