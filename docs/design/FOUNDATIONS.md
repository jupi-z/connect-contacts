# Design foundations — reference baseline

## Direction
A calm, high-trust professional utility: white space, crisp typography, flat surfaces, minimal separators, one primary action per screen. No gradients, decorative glass, excessive shadows, gratuitous illustrations or social-media visual language. Use a temporary wordmark "Connect Contacts" in Inter Semibold (24/32), optional simple outline contact-card icon, until the owner supplies approved brand assets. Label as provisional in cover/handoff only. Do not use Monarque Connect logo without verifying rights and approved variant. No proprietary third-party marks except approved Google/Apple sign-in assets per vendor branding rules.

## Variables (hex)
| Semantic | Light | Dark |
|---|---|---|
| bg/canvas | #FFFFFF | #0F172A |
| bg/subtle | #F8FAFC | #111827 |
| bg/surface | #FFFFFF | #1E293B |
| bg/selected | #EFF6FF | #1E3A5F |
| text/primary | #0F172A | #F8FAFC |
| text/secondary | #475569 | #CBD5E1 |
| text/muted | #64748B | #94A3B8 |
| border/default | #CBD5E1 | #64748B |
| border/subtle | #E2E8F0 | #334155 |
| action/primary | #2563EB | #60A5FA |
| action/on-primary | #FFFFFF | #0F172A |
| action/pressed | #1D4ED8 | #93C5FD |
| focus/ring | #2563EB | #93C5FD |
| status/success | #15803D | #86EFAC |
| status/warning | #92400E | #FCD34D |
| status/error | #B91C1C | #FCA5A5 |
| status/success-bg | #F0FDF4 | #153A2A |
| status/warning-bg | #FFFBEB | #422A12 |
| status/error-bg | #FEF2F2 | #451C24 |
| action/destructive | #B91C1C | #B91C1C |
| action/on-destructive | #FFFFFF | #FFFFFF |

The earlier palette was provisional; use this expanded semantic palette for both modes, with darker foreground status colors for legibility. Verify text contrast (target WCAG AA 4.5:1 normal, 3:1 large; nontext indicators 3:1 where applicable). If failure adjust semantic token, not random instances. Disabled state: muted text and subtle fill, not color alone. Focus visible. Status always text + icon.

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
