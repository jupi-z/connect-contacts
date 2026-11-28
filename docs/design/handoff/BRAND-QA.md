# Concept 3 — vector reconstruction and QA

Status: brand reconstruction completed; full product design remains in progress.

Source: `assets/connect-contacts-concept-03.webp`, 1536 × 1536, 55,588 bytes. SHA-256 `d09b482698f307925d5bd36a4555933feee3d759969335ceaf659ad50f6cad7a`. Byte checksum verified locally before tracing.

Figma: https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5 — Foundations page 2:2; native masters Symbol 4:20, Lockup 17:394, AppIcon 4:25. Six-variant review 5:36; actual SVG export/re-import review 6:120; isolated reference 4:26 (locked); overlay 5:144.

## Executed checks

- PASS — six actual standalone SVG files exported under assets/vector, with viewBox, paths/shapes and inline native gradients; XML parsed and inspected. No image, data URI, external font, text, script, foreignObject or filter in these deliverables.
- PASS — canonical main symbol and wordmark contours traced from the exact source using cubic Bézier paths, not a font substitution. Three binder tabs, two back pages, white head/shoulders/details, orbit and three ringed nodes retained.
- PASS — lower monochrome lockup and white app emblem traced independently from their own source areas. Presentation label/divider, board background and baked presentation shadows excluded.
- PASS — side-by-side and 50% overlay visually inspected at 100% and a 200% detail crop. Evidence in assets/qa. Geometry follows source; no pixel-identical claim is made.
- PASS — 24, 32, 48, 64 and 128 px symbol/app-icon outputs rendered and visually inspected. At 24 px fine detail becomes dense; recommend symbol minimum 32 px, preferably 48 px. No redesigned small-size logo created.
- PASS — all six exported SVGs imported as native Figma components; then each Figma master was exported with SVG_STRING, checked vector-only, and re-imported into a clean frame. All six clean re-imports visually inspected.

## Residual differences and adaptations

The compressed raster is the only source, not an original vector master. Contours are smoothed traces of its antialiased edges. Gradients are sampled/fitted native linear gradients; subtle raster lighting is not reproduced as bitmap shading. Presentation shadows are deliberately excluded as required. Rounded node contours are measured Bézier/circle geometry. These are reconstruction tolerances, not a new logo concept.

Dark color lockup adapts the charcoal outline/binder shapes and Connect wordmark to #FAFAF9 for legibility; warm shapes and wordmark geometry are unchanged. Mono white inverses the lower monochrome source. App icon has an unmasked 1024 square viewBox; its white emblem follows the source placement. Platform store mask/safe-zone acceptance and Flutter SVG renderer testing: NOT RUN, to be validated by the integration agent.

Recommended clear space: one outer orbit-node diameter around the visible mark. Stacked lockup recommended minimum width 200; horizontal mono lockup 180. These are design recommendations from this reconstruction, not a pre-existing brand standard.

Creator/intended rights holder: Ameno Kizele. Intended operator: Monarque Group S.A.S. No executed rights transfer, operator agreement or registration is asserted. Original supplied by owner; existing COPYRIGHT/TRADEMARK/LICENSING policies remain authoritative.
