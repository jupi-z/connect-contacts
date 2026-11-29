# Design verification · v1.3

| Check | Result and evidence |
| --- | --- |
| Frame inventory | Verified size and presence of all 39 canonical and 16 mandatory v1.3 frames, 92 Light/Dark overlay examples, 68 state and route variants, and 23 responsive frames. See [inventory](frames.json). The two M02 compact specimens are in v13Additional. |
| Brand | Verified exact supplied reference checksum, native SVG structure, overlap at 50%, small sizes and Figma reimport of six exports. Minor reconstructed gradient differences are documented in [brand QA](BRAND-QA.md). |
| Visual review | Canonical frames inspected in rendered Figma views. All 16 mandatory variants reviewed. Overlay families inspected in both themes through representative renders. Corrections include inconsistent icons, duplicate report labels, inappropriate manual-scope city field and a dark overlay scrim that lightened the background. |
| Geometry | 80 frames audited for horizontal overflow and sampled interactive component families with no failure. Compact and tablet renders reviewed. Keyboard viewport, long affiliation, and 200% scale sampled in Figma at [M03](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=36-9156), [M06](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=36-9200), [M13](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=36-9217) and [M15](https://www.figma.com/design/nSZSOW30apV6gGPNs8qHs5?node-id=36-9241). |
| Contrast | 1,168 sampled text checks over 57 color pairs, including 30 disabled exemptions. No failing sampled active text. Primary contrast measured 5.427:1 light and 10.204:1 dark. This is a design audit of the sampled pairs. |
| Prototype | Twelve start points and 1208 visible actions read back from Figma. Zero actions read back on disabled instances. Nested controls were materialized on prototype copies where required for persistent links. A full click-through in Presentation view was not executed. |
| Content | Masked phone and OTP fixtures. Official affiliation does not indicate phone verification. Legal and support placeholders remain for confirmation. Logout cleanup starts unchecked according to the latest no-prechecked-consent instruction. |
| Implementation | Actual OS permission and Contacts writes, server effects, Flutter SVG rendering, screen readers, legal review and store acceptance were not tested. |

## Official contacts acceptance traceability

| Criterion | Design evidence | Implementation verification |
| --- | --- | --- |
| OC1 | M02 Setup default and skip in P01 | Verify initial opt-ins and retained access |
| OC2 | M09 and M10 baseline, D06/D07 network in P04 | Verify no official opt-in dependency |
| OC3 | M05 official registry, M06 official profile, P02 system annotation | Verify system insert/vCard on devices |
| OC4 | M10 conditional and separate D06/D07 permission/confirmation | Verify release flag and no unauthorized writes |
| OC5 | Conditional named entries, visible field set and reconsent annotation | Verify versioned reconsent and allowed fields |
| OC6 | M02 denied/limited, D15 revoked and P12 safe stop | Verify on Android/iOS with actual permissions |
| OC7 | D06 disclosure and M11 ownership boundary | Inspect unrelated contacts, network, logs and SDKs |
| OC8 | D10 exclusion and M11 excluded variants in P05 | Verify manual deletion is kept excluded |
| OC9 | Registry behavior specified in [OFFICIAL-CONTACTS.md](../../OFFICIAL-CONTACTS.md) | Verify trusted maintenance, authorization and audit |
| OC10 | M10 cap, S17 and D07 conditional preview | Test deduplication, truncation and existing selections |
| OC11 | M12/M15 and W02, P09/P11 | Verify support and deletion without Contacts permission |
| OC12 | Figma audit and policy gates documented in the product source | Collect real-device and store review evidence before release |

## Actualisation phase 2 — 29 novembre 2026

Le rapport courant de la direction artistique est [WARM-NETWORK-QA.md](WARM-NETWORK-QA.md), accompagné des relevés JSON. Il distingue contrôles de structure, revue visuelle et tests non exécutés. Les résultats historiques ci-dessus ne constituent pas une validation des nouvelles compositions en mode Présentation. Le lecteur reste sur « Loading » ; les 12 parcours ne sont donc pas déclarés testés de bout en bout.
