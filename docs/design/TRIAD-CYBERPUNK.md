# Triad Tactics — arena direction

The October 5, 2026 organizer brief requests a cyberpunk redesign, overriding the earlier homepage composition constraints. Preserve the verified Chroma display fonts and square geometry.

The subject is model-versus-model competition across UNO, Bluff, and Chess. The audience is participants building their own models and harnesses; the homepage explains the competition and leads them to a team.

## Tokens

- Carbon: `#08090b` — page.
- Chalk: `#f6f4ef` — primary text.
- Signal pink: `#ff0080` — Chroma identity and main action.
- Electric cyan: `#00ffff` — UNO and timer status.
- Ultraviolet: `#bf5af2` — Chess labels.
- Slate: `#92929e` — supporting text.

Use authorized Heal the Web for large event titles, Geist for body and controls, and the existing Geist Mono for timer and compact labels. Avoid new font downloads.

## Composition

```
brand                  arena / teams / games            sign in

event name + invitation        card + chess arena illustration

countdown                      start time               24 hours

UNO / ML                       Bluff / ML               Chess / LLM

team invitation                assemble → build → compete
```

The signature is a code-native SVG arrangement of three game pieces: a cyan reverse card, a pink spade card, and a knight with a chessboard. This replaces an initially considered generic wireframe arena with objects specific to this event. Keep movement limited to a slow lift on the front card; respect reduced motion. Surrounding pages use restrained outlines and the same palette.

## Prototype boundaries

Sign-in and password-based team joining are interface previews. Validate input and show honest unconnected states; do not send or persist data. Team preview A/B/C are explicitly labeled layout placeholders, containing unnamed participant slots rather than invented participant data. Real registration remains empty. Search, roster navigation, password visibility, and team-name prefilling work locally.

Event time is fixed to October 14, 2026, 13:00 IST. Before the start, show time until opening. At the start, show 24:00:00 and count down to October 15, 13:00 IST. Clamp at zero and show the closed state. Centralize timestamps in `lib/event.ts`; replace them with authoritative Express data when the backend is connected.

## Timer-first entrance and motion

The follow-up brief opens on a full viewport containing only countdown digits and their units. Navigation and the event introduction begin below it. The timer shrinks and rises with scroll; a compact synchronized countdown enters the sticky header. On phones, four pre-event groups use a two-by-two grid, while the live 24-hour timer uses one row. The header and its countdown fit at 320 px.

GSAP ScrollTrigger controls the countdown exit, timer docking, card-fan opening, section reveals, and staggered game and team cards. Each route owns a reversible animation lifecycle. Respect changes to prefers-reduced-motion, preserve visible no-JavaScript content, and refresh positions after fonts load. Keep native touch scrolling; avoid scroll hijacking. Inputs use 16 px on phones to prevent focus zoom.
