# EP007 — "Who made HUSS HUSS HUSS?"

Step 1 script approved; Steps 2–4 done 2026-12-14; **Step 6 posting pack done 2026-12-14** (`posting.md`). Render: `out/ep007-huss.mp4`
(23.8 s, v6: frame-0 ball + party window, pauses 0.1, lines 9–10 close-ups).
Post: **Mon 2026-12-14 7:00 PM ET** (= Tue 15 Dec 8:00 AM Manila) — or Tue 15 Dec 5 PM ET for one upload a day (see `posting.md`).

## Idea
- Meme-origin test #3 (after EP005 "67" and EP006), in time order, picked by the user.
- Joke engine: Stix thinks he is the lonely grinder; Bulb's "Not you." shuts that down. The anti-party sound then
  becomes party music, still without him.
- Cold open on the sound itself (our Stix-voiced take). Loop: "WITHOUT ME?!" → back to the angry grinding "HUSS".

## Script (12 short lines)
| # | Who | Line |
|---|---|---|
| 1 | Stix | "HUSS HUSS HUSS! HUSS HUSS HUSS!" |
| 2 | Bulb | "Everyone's partying. You're dribbling alone." |
| 3 | Stix | "Because I'm GRINDING!" |
| 4 | Bulb | "Bragging about the grind? Old joke." |
| 5 | Stix | "So who made it FAMOUS?!" |
| 6 | Bulb | "Larpniverse, on TikTok. November 13th." |
| 7 | Bulb | "His Roblox baller skips every party." |
| 8 | Stix | "That's ME!" |
| 9 | Bulb | "Not you. Two days later, a dance REMIX." |
| 10 | Stix | "So the anti-party song plays at PARTIES?!" |
| 11 | Bulb | "Probably. Still without you." |
| 12 | Stix | "WITHOUT ME?!" |

- Hook card (2–5 words): **EVERYONE PARTIED BUT ME**
- On-screen question: **"What are YOU grinding? 👇"**
- Length measured: **25.8 s** (v4 render; v1 was 24.5 s). Clarity pass: **59 words**; lines 2–12 =
  **327 ElevenLabs characters** (re-voiced lines 4/5/7/9/10 = **174**).
- Script gates (CHECKS A): line 1 ✓ (6 words, 1.83 s on screen measured), one number per line ✓, hook card ✓,
  question ✓. **Warn:** third meme-origin episode in a row (EP005 → EP006 → EP007) with the same
  Stix-performs / Bulb-explains / Stix-hopes / Bulb-kills spine; v2's **"Not you."** correction is the
  differentiator. `checkScript` **OK**. **Open:** primary source (see Fact check) before posting.

## Line 1 = the huss sound (0 ElevenLabs characters)
- Source: `public/sfx/stix-huss.mp3` (approved by the user). It goes in as `line-01.mp3` (manual mode), so captions
  and mouth work with no new code.
- ⚠ Episode plays voices ×1.15 and the take was made at final speed → the copy used as `line-01.mp3` is first
  slowed to 1/1.15 (`atempo=0.8695652174`). The two 3-HUSS groups were detected in that copy; `line-01.json` uses
  them, so the captions hit the beats. Checked on the 24.5 s render: the spoken groups are **0.00–0.66 s** and
  **1.02–1.64 s** (÷1.15); their caption pages hold to 0.91 s / 1.89 s, so the text follows the beats.
- Ends ~1.83 s on screen (55 frames); first "HUSS" at 0.00 s. The slowed file has two 3-HUSS groups at
  0–0.76 s and 1.17–1.89 s; `line-01.json` is aligned to those groups, not an even estimate.

## Credit (required, CLAUDE.md)
Description line on every platform: `"Huss huss huss" meme by @larpniverse (TikTok)`.

## Fact check
Read 2026-12-13:
- https://gagbase.com/memes/origin/huss-huss-huss/
- https://meme.com/memes/huss-huss-huss-in-this-town-everybody-goes-out-partying-except-me

| Claim | Lines | Status |
|---|---|---|
| Famous video: TikTok @larpniverse, 13 Nov 2026 | 6 | both pages agree |
| Roblox-animated player dribbles, stays in while the town parties | 7 | both agree ("kid" is NOT supported) |
| "Bragging while others party" is an older format | 4 | both agree, undated |
| Dance / funk-Jersey club remix by @djfunkyehh on 15 Nov ("two days later") | 9 | both agree |
| It plays at parties | 10–11 | not a claim: Stix asks, Bulb says "Probably" |

- **Cut:** "first huss post in February" (earlier research note). One page says the refrain is older, the other says
  13 Nov is the earliest; neither dates anything earlier. So the script says who made it **famous**, not who invented it.
- ⚠ **Gate not fully met:** both pages are secondary sites of modest quality. Know Your Meme and IOL refused the fetch,
  and the original TikTok was not viewed. Before posting, the user opens @larpniverse's video (13 Nov) to confirm.
- View counts differ between sites → none in the script or description.

## Rights
Our own Stix voice and drawings only. No original audio, remix, Roblox avatar or logo. Names said as facts.

## Shot list
| # | Who | Line | Key word | Camera | Emotion / react | Gesture / cue | Background | Why (what the viewer sees) |
|---|---|---|---|---|---|---|---|---|
| 1 | Stix | HUSS ×6 | HUSS | close | angry / – | dribble, party lights behind | court-night (new) | big sweaty face + ball + party = the topic on frame 0 |
| 2 | Bulb | Everyone's partying… | alone | wide | neutral / Stix confused | party window lights up | court-night | reveal: party behind, Stix alone |
| 3 | Stix | Because I'm GRINDING! | GRINDING | close | happy / – | dribble | court-night | his pride |
| 4 | Bulb | Bragging about the grind?… | joke | zoom | neutral / Stix worried | – | court-night | the deflation |
| 5 | Stix | So who made it FAMOUS?! | FAMOUS | close | shocked / – | shrug | court-night | viewer's question |
| 6 | Bulb | Larpniverse, on TikTok… | 13th | zoom | neutral / Stix confused | phone card: "@larpniverse · NOV 13" | court-night | name + date readable = credit on screen |
| 7 | Bulb | His Roblox baller… | party | wide | neutral / Stix shocked | – | court-night | Stix and the party together |
| 8 | Stix | That's ME! | ME | wide | happy / – | thumbsUp | court-night | he sees himself; both stay in frame so Bulb's correction is visible |
| 9 | Bulb | Not you. … a dance REMIX. | REMIX | wide | happy / Stix confused | music notes cue | court-night | the correction + the sound leaves the court |
| 10 | Stix | So the anti-party song plays at PARTIES?! | PARTIES | wide | shocked / – | party window flashes; `pauseAfter 0.7` | court-night | the anti-party sound now moves the party |
| 11 | Bulb | Probably. Still without you. | you | zoom | happy / Stix worried | – | court-night | the kill |
| 12 | Stix | WITHOUT ME?! | ME | close | panicked / – | `pauseAfter 0.9` (question pill ≥2 s) | court-night | loops into the grinding HUSS |

## Step 2 — built 2026-12-14 (reusable)
1. ✅ Background `court-night`: our own flat basketball court + a house with a party window (flashing light, small
   generic dancers), cues for the lights / music notes / name card.
2. ✅ Basketball prop + `dribble` action for Stix.

## Step 4 — voices + render 2026-12-14
- Line 1 is the manual huss take (0 chars); lines 2–12 are ElevenLabs (v1: 312 chars). All 12 lines are in
  `public/episodes/ep007-huss/` with loudness curves.
- **v1:** 735 frames / 24.5 s, 55 words. Kept as `out/ep007-huss-v1.mp4`; script `script-v1.json`;
  old audio `v1-audio/`.
- **v2 text pass:** lines 4/5/7/9/10 rewritten (174 chars) and re-voiced; all other audio reused.
  Kept as `out/ep007-huss-v2.mp4` (774 frames / 25.813 s) and `script-v2.json`.
- **v3 camera fix:** line 8 changed from `close` to `wide` + `thumbsUp`, so Bulb stays in frame and the
  **"Not you."** correction is visible instead of being said off screen during the camera swing.
  Kept as `out/ep007-huss-v3.mp4` / `script-v3.json`.
- **v4 camera fix:** line 9 changed from `zoom` to `wide`, so line 10 starts wide and Stix is in frame for
  "So the anti-party…" instead of talking off screen during the pull-back. No audio change. Final
  `out/ep007-huss.mp4`: 1080x1920, 30 fps, **774 frames / 25.813 s**, 18.4 MB, H.264 + AAC. Kept as
  `out/ep007-huss-v4.mp4` once v5 landed.
- **v5 fixes (no audio change, no line text changed):** (1) frame 0 shows the **ball** and the **lit party window
  with dancers** — `src/animations/motion.ts` kills the gesture spring on frame 0 and gives the dribble a cosine
  phase, `Court.tsx` got a bigger window + light spill and the `party` cue starts 6 frames early, line 1
  `cue: "party"`; (2) pauses `0.3 → 0.1` (25.8 s → 23.8 s); (3) line 9 `wide → close` on Bulb ("Not you.") and
  line 10 `wide → close` on Stix ("PARTIES?!"). Kept `out/ep007-huss-v5.mp4` / `script-v5.json`.
- **v6 fix (same session):** the new Bulb close-up cropped the tip of Stix's `confused` "?" at the left edge
  (his head tilt swings the glyph past the camera's `STIX_REACH` box). Line 9 `react` is now `angry` (Stix is off
  screen in that shot, and the anger mark stays out of frame) — changed in `script.json` + `public/episodes/…`;
  `script-v5.json` is **frozen** at the v5 state (`confused`), so `out/ep007-huss-v5.mp4` stays reproducible.
  Checked on v6 stills 14.87 / 15.67 / 16.67 / 17.17 s (`out/review/ep007-huss-v6/f446|470|500|515.png`): no glyph
  at the left edge. Final `out/ep007-huss.mp4`: **23.8 s**, 0 cuts, motion 99 %, no caption over a face. Kept v5
  as `out/ep007-huss-v5.mp4`.
- Checks: `checkScript` OK; dry run = 5 lines / 174 chars (quota before: 1,536 / 40,000 used, 38,464 left;
  dashboard after: 1,605 used, 38,395 left).
  Contact sheets `out/review/ep007-huss/`: 0 cuts, motion 99%, no caption over a face. Loudness
  **−16.9 LUFS / true peak −1.6 dBTP**.
- Checked the changed beats (v6 timeline, from `buildTimeline`): line 1 **0–1.83 s** (ball in hand + lit party window
  with dancers + both "HUSS" captions on frame 0); line 4 "OLD JOKE." 5.5–7.3 s; line 5 "…FAMOUS?!" 7.4–8.7 s;
  line 6 Bulb zoom 8.8–11.6 s (the `@LARPNIVERSE · NOV 13` credit card pops in on "13th" at ~10.9 s and stays to the end); lines 7–8 wide 11.7–14.8 s ("THAT'S ME!"); line 9 Bulb close
  **"NOT YOU. … A DANCE REMIX." 14.9–17.4 s** (card readable, no stray "?"); line 10 Stix close "…PARTIES?!"
  **17.5–19.5 s** (party window flashing); line 11 Bulb zoom "PROBABLY. STILL WITHOUT YOU." 20.2–21.6 s; line 12
  Stix close "WITHOUT ME?!" 21.7–22.6 s, then the tail to **23.8 s**. Question pill **21.7 → 23.8 s = 2.1 s**
  (hard gate ≥ 2) ✓. Loudness **−16.9 LUFS / −1.6 dBTP**; last frame wide Stix → frame 0 close-up (loop kept).

## Step 6 — posting pack 2026-12-14
- `episodes/ep007-huss/posting.md`: title **"HUSS HUSS HUSS Came From One Lonely Baller 🏀"**, description with the
  two fact sources (gagbase + meme.com) + the required `Credit: "Huss huss huss" meme by @larpniverse (TikTok)`
  line, pinned comment = the on-screen question, thumbnail = frame 0 (backup 15.33 s, the credit card), settings =
  EP006's table.
- Open before posting: the original 13 Nov @larpniverse TikTok (fact gate), the ElevenLabs dashboard (aborted
  line-06 request), and the slot — 7:00 PM ET on Mon 14 Dec clashes with EP006 at 5:00 PM ET the same day.

