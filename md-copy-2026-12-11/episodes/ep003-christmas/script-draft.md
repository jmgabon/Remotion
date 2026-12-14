# EP003 — Why does Christmas get sadder as you get older?

Status: **v1 draft 2026-12-10, waiting for the user's OK (Step 1 🛑).**
Series: first non-planet episode. Format "Bulb diagnoses Stix" (Stix complains, Bulb explains, every fact makes it worse).
Post window: by ~Dec 14 (user: Christmas content works best ~2 weeks before Christmas Eve).
Length: ~22–24 s, 9 lines, ~63 words · Cast: Stix (left, Santa hat), Bulb (right) · Setting: `earth-night` the whole time
Hook card: **"Why Christmas gets sadder"** (backup: "Christmas got SHORTER?!")

| # | Who | Line | Notes |
|---|---|---|---|
| 1 | Stix | "Christmas is BROKEN! It used to last forever!" | the payoff: "BROKEN" at ~0.5 s, 8 words |
| 2 | Bulb | "At five, one year was 20 percent of your life." | setup + number 1 |
| 3 | Stix | "And now?!" | 2 words, quick rhythm change |
| 4 | Bulb | "3 percent. Your whole year is a blink." | number 2 (own maths: 1 ÷ 30) |
| 5 | Stix | "At least I still have SANTA!" | sets up the turn |
| 6 | Bulb | "The average kid stops believing at 8." | number 3 |
| 7 | Stix | "NOBODY told ME?!" | the big joke: adult Stix still believes · beat after |
| 8 | Bulb | "And your brain only saves new stuff. Same tree, same songs? It hits SKIP." | reason 3 |
| 9 | Stix | "Then this year, something NEW! Dear Santa…" | loops: "Dear Santa… Christmas is BROKEN!" |

Ending: `endCard: none` (loop, like EP001/EP002). The letter to Santa *is* the loop: line 9 starts the letter,
line 1 is what Stix writes.

### Why it should work
- **Payoff first:** "Christmas is BROKEN!" lands in the first second on a close-up of sad Stix in a Santa hat.
  Frame 0 says "Christmas" without any words.
- **About the viewer:** every adult has felt it, and comments write themselves ("at 8 I found the presents in the closet").
- **New joke shape** (CHECKS A, no repeated beat): no fall/land, no sleep → night, no diaper. Instead a three-step
  "diagnosis" that turns into a character joke (Stix, a grown man, still believes in Santa) and a hopeful fix.
- **Not a downer:** sad → shocked → hopeful. No talk of depression or loneliness; the fix is "do something new".
- **Comment bait for the pin:** "How old were you when you found out about Santa? 🎅"

## Fact check
- **20 % at age 5, ~3 % at age 30** — own maths (1 ÷ 5 = 20 %, 1 ÷ 30 = 3.3 %). This is the "proportional" idea
  of why time feels faster with age; scientists treat it as one explanation, not a proven cause, so Bulb only says
  the maths. Background: Scientific American, "Why Does Time Seem to Speed Up with Age?"
  https://www.scientificamerican.com/article/why-does-time-seem-to-speed-up-with-age/
- **Kids stop believing in Santa at about 8 on average** — University of Exeter Santa survey (Prof. Chris Boyle,
  1,200+ responses, mostly adults remembering childhood; mean 8.03 in England, 8.58 in Scotland; 65 % played along
  after they knew). https://news-archive.exeter.ac.uk/2018/december/title_697103_en.html
  Caveat for the description: studies that ask children directly find belief peaks ~5 and drops by 8–9. "Average kid
  … at 8" is true to the survey.
- **Your brain saves new experiences, not familiar ones → a samey year feels short when you look back** —
  Scientific American Mind: the brain encodes new experiences but not familiar ones into memory, and looking-back
  time judgments depend on how many new memories were made. Same article as above;
  also https://www.scientificamerican.com/article/why-does-time-fly-as-we-get-older/
  "It hits SKIP" = joke wording for "doesn't encode it as a new memory".
- Spare (description only, not spoken): NRF forecasts US Nov–Dec 2026 holiday sales of ~$1.013 trillion (+4.2 %),
  press release 2026-10-15 https://nrf.com/media-center/press-releases/nrf-forecasts-2026-holiday-sales-growth-as-consumers-remain-resilient
  (no confirmed 2026 per-person number, so no money line in the script).

## Shot list
| # | Who | Line | Key word | Camera | Speaker emotion / other's react | Gesture / action / wear | Background | Why (what the viewer must see) |
|---|---|---|---|---|---|---|---|---|
| 1 | Stix | "Christmas is BROKEN! It used to last forever!" | BROKEN | close (auto hook close-up) | worried / – | wear `santa-hat` | earth-night | sad face + Santa hat fill the screen on "BROKEN" |
| 2 | Bulb | "At five, one year was 20 percent of your life." | 20 | zoom (swings wide first, lands on "20") | neutral (smug) / Stix confused | – | | Bulb's smug face on the number |
| 3 | Stix | "And now?!" | now | close | worried / – | headTilt | | quick cut back to Stix's dread |
| 4 | Bulb | "3 percent. Your whole year is a blink." | 3 | zoom | neutral / Stix shocked | – | | number 2 lands; Stix reacts off-shot, then… |
| 5 | Stix | "At least I still have SANTA!" | SANTA | wide | happy / Bulb neutral | thumbsUp | | pull-back: both in shot, Stix proud, Bulb unimpressed |
| 6 | Bulb | "The average kid stops believing at 8." | 8 | zoom | neutral / Stix shocked | – | | the turn; push in on "8" |
| 7 | Stix | "NOBODY told ME?!" | NOBODY | close · pause 0.6 | shocked / – | facepalm | | THE joke: adult Stix still believed. Beat after it |
| 8 | Bulb | "And your brain only saves new stuff. Same tree, same songs? It hits SKIP." | SKIP | zoom | neutral / Stix panicked | – | | escalation to panic; push lands on "SKIP" |
| 9 | Stix | "Then this year, something NEW! Dear Santa…" | NEW | wide | happy / Bulb happy | point | | hopeful turn; frame matches line 1 for the loop (close-up comes back on frame 0) |

Shape check: 0–2 s hook · 2–8 s setup + 2 numbers · ~10 s turn (Santa) · ~14 s the big joke · ~18 s reason 3 ·
last 2–3 s fix + loop. A new reveal/joke every ~4–5 s. 0 background changes (OK, ≤ 3).

## Step 2 — new assets this script needs (build only after OK)
1. **Santa hat** (`"wear": "santa-hat"`, needed): red cone, white fluffy band + pompom, sits on Stix's head and tilts
   with it (`headExtras` slot). Unlike the diaper, subtitles should *not* move up for a hat. Reusable every December.
2. **Falling snow** on `earth-night` (optional, nice): light, flat flakes drifting down (no blur), e.g. a new
   background name `earth-snow-night` so EP001/EP002 look unchanged. Makes "Christmas" read in the first frame
   together with the hat.
Not needed: no new action, no new emotion (no "sad" face yet: `worried` stands in).

## Notes
- Est. ElevenLabs cost: ~330 characters (exact number in the Step 3 dry run).
- Title idea: "Why Christmas Gets Sadder Every Year 🎄😢" · Hashtags #Christmas #WhyDoes #Psychology #DorkyFacts
- Pinned comment: "How old were you when you found out about Santa? 🎅 (Stix was 34.)"
