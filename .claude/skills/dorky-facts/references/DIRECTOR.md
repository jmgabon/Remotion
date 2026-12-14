# Director — the shot list (do it before writing script.json)

Adapted from the Pinoy kit's "hire a director" step (`reference/pinoy-animated-shorts/references/01, 03, 05`) to our
2D system. In the kit, planning every line's camera before building took one short from 41 hard cuts to 18 and to a
normal shot length. We already have the camera code (`Camera.tsx`, `makePlan`); the shot list makes sure each line
uses it on purpose.

## When
Step 1, right after the lines are approved and before Step 3 (script.json). Put the table in `script-draft.md`
under `## Shot list`. The user approves it with the script.

## The table (one row per line)
| # | Who | Line | Key word | Camera | Speaker emotion / other's react | Gesture / action / wear | Background | Why (what the viewer must see) |
|---|---|---|---|---|---|---|---|---|
| 1 | Stix | "I'd be DEAD before my first birthday!" | DEAD | close | panicked / – | – | space-neptune | his face fills the screen on the payoff word |

- **Key word** = the word the camera move lands on: the number, the SHOUTED word, or the punchline noun.
  `zoom` lands on the first number, else a SHOUTED word, else the last word, so write the line to match
  (put the number in, or SHOUT the word).
- **Camera** uses only our vocabulary: `wide`, `zoom`, `close`, `punch` (and the automatic hook close-up on frame 0).
- **Why** column: if you can't say what the viewer must see, the shot is filler. Change it or cut the line.

## Rules (measured on top shorts, mapped to our options)
1. **Something changes every 2–3 s**: camera, emotion, gesture or background. Reference: a move every 2.2 s,
   average shot 4.2 s, camera moving 77 % of the time (our creep covers the "never still" part).
2. **Push-in is the default** (53 % of moves): `zoom` onto the speaker, landing on the key word.
3. **Pull-back = reveal** (22 %): `wide` when something new appears (no floor, a second character reacting,
   a new place). Put it on the line where the reveal is *said*.
4. **Travel, don't cut**: speaker changes are handled by the camera; save background switches (our only "cuts",
   5-frame dissolves) for a place/time change or a punchline. Aim for ≤ 3 background changes per episode.
5. **Close-ups are for reactions and payoffs**, not information. Two `close` lines in a row = fine for a
   shocked back-and-forth; three = monotone.
6. **Don't `punch` right after a `close`** (it keeps the close framing and can cut the speaker off).
   After any `close`/`zoom`, the next line that needs both characters gets `wide`.
7. **The reaction carries the joke**: on Bulb's fact lines, give Stix a `react` (confused → worried → panicked
   escalates over the episode). The listener's face is half the comedy.
8. **Pauses only before punchlines**: `pauseAfter` 0.6–0.9 before one big payoff per episode; elsewhere ≤ 0.3.
9. **First and last shot match** for the loop: the last line's framing/emotion should cut cleanly into frame 0.

## Check the plan against the episode's shape
- 0–2 s: hook (payoff word, close-up).
- 2–8 s: the setup fact + first escalation (zoom on the number).
- every ~5–7 s after that: a new "re-hook" (new problem for Stix, a reveal, a background change).
- last 2–3 s: callback / loop line.
If a 7-second stretch has no new problem, reveal or joke, that is where viewers will leave: fix it in the plan.
