# EP002 — What if you were born on Neptune?

Status: script APPROVED 2026-12-08 (audited version; becomes script.json in phase 3)
Series: "What if…" → mini-series "Born on…" (EP001 Jupiter, EP002 Neptune)
Length: ~35 s, 12 lines · Cast: Stix (suffers), Bulb (smug) · Setting: space → Neptune clouds → fall → Earth
Hook card: "Dead before turning 1?!" (backup: "Age 122. Still not 1.")

| # | Who | Line | Emotion / action / camera / background |
|---|---|---|---|
| 1 | Stix | "Born on Neptune? You'd die before your first birthday." | Shocked · punch · `space` (Neptune shown) |
| 2 | Bulb | "One Neptune year is 165 of ours." | Neutral (smug) · Stix confused · wide |
| 3 | Stix | "So my first birthday is at… 165?!" | Shocked · punch · → `neptune-day` |
| 4 | Bulb | "Neptune was discovered in 1846. Its first birthday was 2011." | Happy · close |
| 5 | Stix | "So nobody from its baby shower made it to the party?!" | Shocked · zoom |
| 6 | Bulb | "Also, it's an ice giant. No solid ground." | Neutral · Stix panicked · wide |
| 7 | Stix | "Not AGAIN!" | Shocked · `action: fall` (callback to EP001's fall) |
| 8 | Stix | "Okay… how many sleeps till my birthday?" | Worried · headTilt · wide |
| 9 | Bulb | "Days are 16 hours. About ninety thousand sleeps." | Happy · close · → `neptune-night` |
| 10 | Stix | "Sleep?! In THIS wind?!" | Panicked · close |
| 11 | Bulb | "Windiest world in the solar system. Over 2,000 km/h. Good luck with the candles." | Neutral · Stix worried · wide · pause 0.9 |
| 12 | Stix | "Earth! One birthday a year! I'm never leaving. Because…" | Happy → worried · `action: land` · → `earth-day` · loops into line 1 ("…Born on Neptune? You'd die before your first birthday.") |

Ending: `endCard: none` (loop), like EP001.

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
- Estimated ElevenLabs cost: ~520 characters (exact count in phase 3 dry run).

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
