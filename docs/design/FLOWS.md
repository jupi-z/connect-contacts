# Prototype and navigation contract

## Routes
M01 -> M02 (new) or M05 (returning); M02 -> M03 or M05 later; M03 -> M04 -> M03/M07; M03 save -> M07; M07 -> D05/M03/M08/M13/M12. Root tab set M05/M09/M07, remember stack/scroll where practical; secondary screens push, back restores previous route. M05 -> M06 or D01; M06 -> D06/D07, D11/D12, native actions. M09 -> M10/M11, D07/D08/D09/D15; M10 -> D02/D03/D06/D07; M11 -> M06/D10. M12 -> M04/M13/M14/M15/W03/D13/D14; M13 -> D05; M14 -> D11; M15 -> D14/S19/S20 -> M01. M08 -> W01 via authorized link; W01 -> app deep link when supported. W03 -> W02; W02 -> secure identity flow/D14 equivalent. A01 -> A02 -> A03; back A02; sign-out A01. External provider/OS surfaces annotated.

## Required prototype paths (each start frame linked)
P01 First-time: M01 -> M02 -> M03 -> M04 entry/OTP -> M07 draft -> D05 explicit consent -> M05. Also branch skip/draft, invalid OTP, publication disabled.
P02 Discover: M05 query -> D01 -> M05 results -> M06 -> native call/WhatsApp/email annotation; restricted case S18.
P03 Individual sync: M06 -> D06 -> simulated OS allow -> D07 -> D08 -> D09 -> M11. Denial -> D15, fallback vCard, no false success.
P04 Scope sync: M09 off -> M10 city/sector/all variants -> cap S17 -> D06 if necessary -> D07 -> D08 -> D09 -> M09. Pause/restart and manual refresh. Limited iOS permission branch.
P05 Manage: M11 -> D10 exclusion -> excluded tab -> reinclude -> M09; remove all confirmation/cancel.
P06 Privacy: M07 -> M13 -> D05 preview -> disable sharing/withdraw -> server-confirmed private -> M08 private state; independent-copy notice.
P07 Share: M07 -> M08 -> copy/QR -> W01 authorized and W01 restricted; no bypass.
P08 Safety: M06 -> D12 receipt, D11 block -> M14 unblock. No contact details in reports.
P09 Account: M12 -> D14 linking cancel/conflict -> D13 logout; M15 checkbox -> D14 -> S19 -> S20 -> M01; error branch.
P10 Admin: A01 authorized -> A02 filter -> A03 justify/suspend -> history -> reinstate/close -> A02; unauthorized branch.
P11 Web deletion: W03 -> W02 -> identity confirmation -> pending -> confirmed receipt/completion variants.
P12 Resilience: M05 offline S09, M09 running -> S15 partial -> safe resume, M10 permission limited -> D15, M06 S18. No mutation on stale snapshot; no fabricated activity.

Prototype uses static synthetic state transitions, not actual backend. Label demo interactions in annotations. Use transitions 150–200ms ease-out or instant, reduced-motion alternative; no decorative complex animation. Every back/close/cancel works. Screen route IDs and widget mapping documented in handoff.

## Binding v1.3 amendment
Extend existing P01/P02/P03/P04/P05/P06/P09/P12 branches as specified in [OFFICIAL-CONTACTS-UX.md](OFFICIAL-CONTACTS-UX.md). M02 setup is a substep, not new route. Skip/deny proceeds to profile/directory; no repeated forced prompts. Official individual saving never requires group consent.
