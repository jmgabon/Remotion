# Craft — ideas, comedy, acting and picture for a great Dorky Facts short

Our own lessons + the Pinoy kit's story formula and shape guide (`02_STORY_FORMULA.md`, `04_SHAPE_GUIDE.md`,
`07_BASIC_LIGHT.md`), adapted to a 2D stickman explainer. Numbers come from `REFERENCE-RULES.md`.

## 1. Picking an idea
A good episode idea passes all four:
1. **A personal, absurd result** a viewer can picture themselves in: "you'd still be in diapers at 24",
   "you'd die before your first birthday". Not "Jupiter is big".
2. **A real number behind it** from a primary source (NASA, NOAA, NIH, Smithsonian, a university).
3. **Stix can suffer it on screen** with what we have (backgrounds, emotions, fall/land, wear), or with one small new
   asset worth reusing later.
4. **Not done before** on this channel, and not a near copy of a big channel's video (check YouTube search).
Idea formulas that fit the cast: "What if you were born on / lived in / were the size of / ate only…";
"Stix tries [real fact] for a day"; "Bulb proves Stix wrong about [common myth]".
Keep a mix: after 3 "Born on [planet]" episodes, switch theme (animals, body, history, everyday science).

## 2. Writing the joke
- **Structure per episode**: payoff hook → the fact that explains it → escalation ×2–3 (each fact makes Stix's life
  worse) → twist or callback → loop line. (Kit arc, mapped: Stix "does something that looks stupid", Bulb
  doubts/smugs, it gets worse, the fact is the turn.)
- **Result first, reason second** (kit rule): "Neptune's own first birthday? 2011." then "It was found in 1846."
- **Rule of three**: two normal beats, the third breaks the pattern ("One birthday. Then none. Then the planet's
  own birthday beats you.").
- **Specific beats general**: "115 moons" not "lots of moons"; "165 of ours" not "a very long time".
- **Stix = hope, Bulb = reality.** Stix finds an upside ("115 moons!"), Bulb kills it ("And not one remembers your
  birthday."). That turn is the reliable joke engine.
- **Callbacks** across episodes ("Not AGAIN!") reward returning viewers; one per episode, max.
- **Punchline word last** in the sentence, then a beat (`pauseAfter` 0.6–0.9 once per episode).
- Read every line aloud at speed: if you need a breath in the middle, split it into two lines.
- No warm-up, no "did you know", no "subscribe", no goodbye. The loop is the ending.

## 3. Acting (making 2D stick figures feel alive)
- **Every line has a listener reaction** (`react`). Escalate it: confused → worried → panicked.
- **Change the face every line**; same emotion twice in a row only if the second is bigger (shocked → panicked).
- **Gestures sparingly**: one per 2–3 lines, matched to the words (point at the thing, shrug at the excuse,
  facepalm at Bulb, thumbsUp on the fake-happy ending). A gesture on every line = noise.
- Animation principles already in the code: anticipation + squash on `fall`/`land`, follow-through on gestures
  (spring in, ease out), idle bob/blinks (never dead still), ease-in-out camera with the peak at 40 %.
  When building new actions, keep those: wind-up before a move, overshoot and settle after it, nothing linear.
- **Silhouette test**: a pose must read as a black shape. Arms away from the body, head tilt, clear lean.

## 4. Picture
- **Hero object gets the detail**: the planet / prop the joke is about is the most detailed and best-lit thing on
  screen; characters stay simple (kit rule).
- **Faces always bright** and readable against the background (white heads on dark space are good; check Bulb's
  lit glass against yellow backgrounds).
- **One light direction** per episode (planet glare upper-right, shade crescent lower-left, as built).
- **Change the shape, don't add parts** when something looks plain (kit rule zero): a tilt, a taper, an off-level
  mouth, a heavier lower outline, not extra details.
- Brows carry the emotion (thick inner end, tapered tip); small, slightly off-level mouths read more alive.
- **First second = a picture, not a face.** EP002 data: the swipe happens in < 1 s, before a word is understood.
  Frame 0 needs the topic visible (EP003 v4: the hook card covered the Santa hat → v5: 2-line card, hat in full)
  and the payoff word needs a thing happening on screen (EP003 v5: tree lights pop + star falls on "BROKEN!").
- Extra text belongs inside the world (a sign, a label, a cake topper), not as overlay cards. Only the hook card is an overlay.
- Phone safe area: nothing important above y 150, below y 1500, or right of x 940 between y 860–1500.

## 5. Sound
- Sound carries the jokes: a hit on frame 0, whoosh on fast moves, slide whistle on falls, thud on landings (automatic).
- Put any new accent IN a pause, not on a key word (kit rule). Music 18–23 dB under the voices.
- New sounds: real recordings only, CC0 / CC BY, title and licence read, row in `CREDITS.md`.

## 6. Retention habits (from our own numbers)
- EP001: ~60 % swiped away in the first second; TikTok "stopped at 0:02" → payoff first (now a hard gate).
- EP001: a dip at ~17 s on the fact-heavy gravity line → one number per line.
- After 0:05 EP001's curve was nearly flat → the comedy holds; the hook decides the video.
- EP001–EP002: likes + comments under 1 % (target 3–5 %); YouTube's AI suggested a question in the last 2–3 s →
  on-screen `question` over the last line (text only, from EP003 v4), matching the pinned comment. A spoken one was
  rejected: it breaks the loop line. Compare like/comment rate of episodes with and without it before calling it a win.
- Track every episode's numbers in PROGRESS.md and update this section when a new pattern shows up twice.
