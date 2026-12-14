# EP002 — What if you were born on Neptune?

**v3 (2026-12-09): payoff-first opening.** EP001's TikTok retention said "most viewers stopped at 0:02", and at 0:02
EP002 v2 had only reached "Born on… Neptune?". Changed lines 1, 2, 9 (167 ElevenLabs chars), rest unchanged:
- Line 1 (Stix, panicked, `close`): "I'd be DEAD before my first birthday!" → "DEAD" at ~0.55 s, line done at ~2.1 s.
- Line 2 (Bulb): "If you were born on Neptune, yes. One year there is 165 of ours." (the setup moved here)
- Line 9: "…I'm never leaving. Because on Neptune…" → loops into line 1.
- Render `out/ep002-neptune.mp4` 27.7 s (v2 = 26.0 s, kept as `out/ep002-neptune-v2.mp4`, script `script-v2-render2.json`, old audio `v2-audio/`).
The table below is v2 except those three lines.

Status: v2 APPROVED 2026-12-08, rewritten to the new rules (SCRIPT-GUIDE §6 "aim for 20–28 s", REFERENCE-RULES §2–3). v1 (12 lines, ~35 s, approved earlier) kept in `script-draft-v1.md`.
Series: "What if…" → mini-series "Born on…" (EP001 Jupiter, EP002 Neptune)
Length: ~24–26 s, 9 lines, 73 words · Cast: Stix (suffers), Bulb (smug) · Setting: space → Neptune clouds → fall (night) → Earth
Hook card: "Dead before turning 1?!" (same weird thing as line 1, other words) (backup: "Age 122. Still not 1.")

| # | Who | Line | Emotion / action / camera / background |
|---|---|---|---|
| 1 | Stix | "Born on Neptune? You'd die before your first birthday." | Shocked · punch · `space-neptune` (frame 0) |
| 2 | Bulb | "One Neptune year is 165 of ours." | Neutral (smug) · Stix confused · zoom (lands on "165") |
| 3 | Stix | "So my first birthday is at… 165?!" | Shocked · close · → `neptune-day` (dissolve) · pause 0.4 |
| 4 | Bulb | "Neptune's own first birthday? 2011. It was found in 1846." | Happy · zoom (lands on "2011") |
| 5 | Stix | "So nobody from its baby shower made it to the PARTY?!" | Shocked · zoom (lands on "PARTY") |
| 6 | Bulb | "Also, it's an ice giant. No solid ground." | Neutral · Stix panicked · wide (pull-back reveal) |
| 7 | Stix | "Not AGAIN!" | Shocked · `action: fall` (wind sway, EP001 callback) |
| 8 | Bulb | "Windiest world in the solar system. Good luck with the candles." | Neutral · Stix worried · close · → `neptune-night` (mid-fall sky dissolve) · pause 0.9 (before landing) |
| 9 | Stix | "Earth! One birthday a year! I'm never leaving. Because…" | Happy · `action: land` · → `earth-day` · loops into line 1 |

Ending: `endCard: none` (loop), like EP001.

### What changed from v1 (and why)
- 12 → 9 lines, ~35 s → ~25 s (new target 20–28 s).
- Cut the "sleeps" beat (old lines 8–10: "how many sleeps", "16 hours / ninety thousand sleeps", "Sleep?! In THIS wind?!"): it copied EP001's sleep → night beat (the audit flagged that too). The wind joke now lands *while Stix is swaying in the wind* during the fall.
- Line 4 reordered result first ("first birthday? 2011."), reason second (REFERENCE-RULES §2).
- Dropped "Over 2,000 km/h" from the wind line: shorter, and avoids the voice misreading "km/h". The number goes in the description / pinned comment.
- Camera follows the new grammar: push-ins (`zoom`) land on the key number/word, one pull-back reveal before the fall, no `punch` right after a close-up (known nit). Only one long pause (0.9, before the landing); the rest ≤ 0.4.
- Unused now: `neptune-night` is used as the fall sky only; the 16-hour day / 90,000 sleeps facts are spare for the description.

## Independent audit (2026-12-08)
- Earlier draft scored 6.5/10: hook could read as "nobody lives on Neptune", line 2 textbook opener, "missed the party" vague, middle copied EP001's sleep → night beat, wind fact not tied to the birthday, cake needed an unbuilt prop.
- All 5 suggested line fixes applied (lines 1, 2, 4, 5, 8, 9, 11, 12). Hook card changed.
- Not applied (optional, needs new code): on-screen counter "Stix's Neptune age: 0.00" that never moves while Earth years fly by.
- Comment bait for posting packs: "Comment your Neptune age (your age ÷ 165)".

## Why it should work (EP001 lessons)
- Hook talks to "you" with a stake and pays off in line 3; line 5 makes the joke concrete.
- No filler: every Bulb line is a fact that makes Stix's life worse.
- Line 7 is a series callback ("Not AGAIN!") for viewers who saw EP001.
- Loop: "Because…" → "Born on Neptune? You'd die before your first birthday."
- Estimated ElevenLabs cost: v2 ~400 characters (v1 was 527; exact count in phase 3 dry run).

## Fact check (NASA)
- 8th and most distant planet — science.nasa.gov/neptune/neptune-facts (updated 2026-10-15). Not spoken any more; use in the description.
- Year ≈ 165 Earth years (60,190 Earth days) — same page
- Found in 1846 (Galle); "In 2011 Neptune completed its first 165-year orbit since its discovery in 1846" — same page; also science.nasa.gov/missions/hubble/neptune-completes-its-first-circuit-around-the-sun-since-its-discovery (Hubble, 2011-07-12). "Its first birthday was 2011" = this fact.
- Day ≈ 16 hours — same facts page
- No solid surface; "ice giant" — same facts page
- "Our solar system's windiest world", winds over 2,000 km/h (1,200 mph) — same facts page. NASA says "windiest world", not "fastest winds".
- 16 moons ("16 officially recognized moons") — science.nasa.gov/neptune/moons (updated 2026-09-21). Spare fact for the description or pinned comment.
- "About ninety thousand sleeps": 60,190 Earth days × 24 h ÷ 16 h ≈ 90,285 Neptune days (own maths from NASA numbers).
- "You'd die before your first birthday": oldest verified human lifespan is 122 years (Jeanne Calment, general record, not NASA) < 165.

## Notes for the build
- New backgrounds needed (phase 2): `neptune-day`, `neptune-night` (blue ice-giant clouds, wind streaks; night = stars + Triton), Neptune in `space`, Neptune skies in the fall scene.
- No new props needed (cake line removed).
- Title idea: "You'd Die Before Your First Birthday on Neptune 🎂🔵" · Pinned comment: "divide your age by 165".
