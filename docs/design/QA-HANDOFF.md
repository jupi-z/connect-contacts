# Quality assurance and handoff

## Required inventory (logical counts)
- [ ] 15 mobile routes M01–M15, two theme modes = 30 canonical frames.
- [ ] A01–A03 desktop light = 3; W01–W03 desktop/mobile light = 6; total canonical frames 39.
- [ ] 15 overlay families D01–D15 in both modes; 20 state families S01–S20, annotated mapping and representative variants.
- [ ] Responsive checks at specified dimensions; native dialogs annotated; not included in canonical counts.
- [ ] All 12 flows P01–P12 connected and tested; no dead ends.
- [ ] 22 profile fields, 8 mandatory for publication, 14 optional. This corrects earlier count; preserve product source.
- [ ] Three root tabs only; no future feature routes.

## Brand acceptance (mandatory before using logo)
- [ ] Canonical reference available and checksum verified; original board confined to locked reference layer.
- [ ] All six SVG assets specified in BRAND-ASSETS.md exported, vector-only, no embedded image/data URI/external font, and round-trip inspected.
- [ ] Native Figma masters and variants created; compare overlays at 50% opacity and inspect proportions, letterforms, gradients and small sizes; document differences.
- [ ] Only validated SVG/native vectors used in product frames; warm semantic palette unchanged; no temporary logo or Monarque Connect butterfly substituted.

## Visual and accessibility review
- [ ] Semantic tokens bound to master components; no detached instances except justified; editable Auto Layout, variants, consistent icons/typography.
- [ ] Light/dark contrast checked; text scale and long content, touch targets >=48; focus order, keyboard/scroll, safe areas, screen-reader names/announcements annotated.
- [ ] Inspect every canonical frame at normal scale; no overlap, truncation of essential copy, orphan labels, misalignment, horizontal overflow, obscured primary CTA. Check compact and tablet frames; use actual rendered inspection not only layer counts.
- [ ] No real PII; placeholder legal/support assets and any unresolved brand dependency recorded; no fake badges, fake live links, false verification, impossible sync behavior.

## Functional traceability
| Product criterion | Design surfaces |
|---|---|
| M1 Auth | M01, M12, D14, P01/P09 |
| M2 Profile/consent | M02/M03/M07/M13, D05 |
| M3 Phone | M04, S07/S08 |
| M4 Directory | M05/M06/W01, D01, S18 |
| M5 Sync | M09/M10/M11/M06, D06–D10/D15, S10–S17 |
| M6 QR/vCard | M08/M06/W01, P07 |
| M7 Deletion/withdrawal | M13/M15/W02, D05/D14, S19/S20 |
| M8 Moderation | A01/A02/A03, D11/D12 |
| M9 Recovery | S01/S09/S15/S16, P12 |
| M10 French/accessibility | all, W03/M12 |
Do not claim functional implementation/testing from Figma alone.

## Developer handoff
Return file URL and links to Foundations, Components, Light/Dark, Admin, Public, States, prototype starts. Deliver a frame inventory (ID, node link, variant, route, owner, acceptance criterion); semantic token export with hex/light/dark/type/spacing/radii; Flutter mapping (theme extension, widget names, navigation, field validation, accessibility labels, native platform notes); component and state list, icon/font provenance and asset rights; review screenshots of key frames; unresolved blockers and deviations with rationale. Example widget names: AppShell, ContactRow, ProfileHeader, SyncStatusCard, ScopeSelector, ConsentSwitchRow, AsyncState, ConfirmDialog; do not introduce extra libraries or claim code written. Export all six required logo SVGs and editable SVG icons where needed, not rasterized UI.

Before delivery, mark each checklist item pass/fail/not run with evidence. Record final Figma file URL and spec commit in a handoff report on design branch if permitted. Owner review required before main merge. If Figma lacks capability for a variant or interaction, document limitation and supply annotated design, never silently omit.

## v1.3 additional acceptance
- [ ] 8 named Light/Dark review variants (16 frames) in OFFICIAL-CONTACTS-UX.md; affected canonical routes/overlays updated in place.
- [ ] First-session skip/deny/limited paths work; independent opt-in, no forced or prechecked consent; normal sync independent; official group conditional only.
- [ ] Official affiliation, individual native save, withdrawal/exclusion, combined cap, no false claims and account deletion reachable. OC1–OC12 design traceability documented; actual device tests not claimed.
