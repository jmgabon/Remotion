# Judge — score every version, the user decides

Adapted from the Pinoy kit's judge round (`01_WORKFLOW.md` step 4, `05_AGENT_TEAM.md`). Claude has no taste of
its own: it scores against the measured rules (`REFERENCE-RULES.md`) and our own stats, then the user picks fixes.

## When
- Step 5 (review) for every render, and on any "is this good?" question.
- After posting: again with the real retention numbers (section C).

## A. The score table (one row each, 1–10, one short reason + timestamp)
| Area | What 10 looks like |
|---|---|
| Hook (0–2 s) | payoff word ≤ 0.7 s, Stix's face fills the screen, hook card + line 1 say the same weird thing |
| Story & jokes | every fact has a joke, escalates (Stix suffers more each beat), ends on a callback/loop |
| Pace | 20–28 s, a new problem/reveal every ~5–7 s, no filler line, ~3.3 words/s |
| Characters & acting | clear emotions, listener reacts, gestures fit the words, Stix and Bulb stay in character |
| Camera | moves land on key words, reveals on reveals, no faces cut, ≤ 1 hard cut |
| World & picture | the hero object (planet, prop) is the most detailed thing, backgrounds readable, captions clear |
| Sound | voices clear over music, SFX on the action not on key words, −14…−17 LUFS |
| Originality | would a viewer who saw the last 3 episodes feel this one is new? |
| **Overall** | would *you* watch it twice? |

Rules:
- Cartoon magic is allowed (Stix falling through a gas giant is fine). Fix only what a viewer would notice.
- Every score below 7 needs a concrete fix ("move 'DEAD' to the first word", not "make the hook stronger").
- Compare with the previous version in numbers: length, payoff-word time, motion %, cuts, LUFS, true peak, words/s.

## B. Versions table (put it in PROGRESS.md under the episode)
| Version | Length | Payoff word | Motion | Cuts | LUFS / TP | What changed | Score |
|---|---|---|---|---|---|---|---|
| v2 | 26.0 s | "die" 1.46 s | 97 % | 0 | −17.5 / −1.65 | sound + opening fixes | – |
| v3 | 27.7 s | "DEAD" 0.55 s | 98 % | 0 | −17.2 / −1.3 | payoff-first lines 1, 2, 9 | – |

## C. Reading real stats (after posting)
| Where the curve drops | Most likely cause | Fix in the next episode |
|---|---|---|
| 0–2 s (swiped away) | setup before payoff, small/unclear first frame | payoff word first, close-up, visual gag on frame 0 |
| a step down mid-video | a fact-heavy or two-number line, no new problem for 7+ s | one number per line, add a reveal / reaction |
| slow slide all the way | too long, same shot type repeated | cut to ≤ 25 s, vary camera every 2–3 s |
| drop just before the end | weak ending, no loop | end on a callback that leads into line 1 |
| good retention, few likes/comments | no reason to comment | pinned question with the viewer's own number, a debatable joke |
Benchmarks: ≥ 70 % "stayed to watch" (YouTube) is the push zone; avg % viewed ≥ 80 % is strong; like rate 3–5 %.

## D. Independent judge (optional)
For a second opinion the user can ask Claude to run one judge subagent that reads `REFERENCE-RULES.md`, this file,
the script and the contact sheets, and returns only the score table. It costs a lot of tokens, so only when asked.
