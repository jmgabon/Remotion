# Reference Rules — what makes a short good (measured, not guessed)

Source: `reference/pinoy-animated-shorts/` (a Claude skill kit built by measuring top animated story shorts,
16–35 M views each). We do NOT copy its Pinoy/Taglish parts, characters or 3D engine. We take its **method and
numbers** and apply them to Dorky Facts (2D stickman, Remotion, English). Read this before writing a script,
planning camera, or judging a render.

---

## 1. Give Claude eyes: measure references, don't describe them
Claude has no taste of its own; its taste is the reference you give it.
1. Put 5–10 top shorts in the style you want in `reference/videos/` (your own downloads, study only, never reused).
2. Run `python scripts/sheet.py reference/videos/<file>.mp4` on each → contact sheets + `motion.txt`.
3. Ask Claude to MEASURE: hook end time, words per second, cuts vs camera moves, % of frames moving,
   caption size/position, colour, loudness. Check a few numbers by eye (fast camera moves fool cut detectors).
4. Turn the numbers into rules in this file. Every second of a great short has a rule behind it.

### Frames vs context (why we use contact sheets)
Context cost is **per image**, not per frame. A full 1080x1920 frame is shrunk to ~880x1568 ≈ **1.8k tokens**.
A 6x4 contact sheet (24 frames, 1080x1280) is also ≈ **1.8k tokens**.

| Watching a 35 s video | Images | ≈ Context |
|---|---|---|
| 70 separate frames (every 0.5 s) | 70 | ~130k tokens (breaks the session) |
| Contact sheets every 0.5 s | 3 | ~6k tokens |
| Contact sheets every 0.25 s | 6 | ~11k tokens |

So: **more frames = fine, as long as they are on sheets.** Use 0.5 s for a normal check, 0.25 s for fast
action. Use a single full-size still only to inspect fine detail (a face, a prop edge). For many reference
videos at once, let a subagent read the sheets and return only text rules — its images never enter the main chat.

## 2. Story formula (45–65 s story shorts; our "What if" shorts are 30–40 s, same rules)
- **Hook in the first 1.7–5 s**: ONE sentence, no intro, built on a contradiction:
  strange action ("He paid strangers to push empty carts"), paradox fact, or conditional promise ("If you…, you'd…").
  **Our own data overrides the 1.7–5 s range for Shorts/TikTok:** EP001 lost most viewers at 0:02 while line 1 was
  still on its setup words. Put the payoff word in the first 0.7 s and finish the hook sentence by ~2 s; the
  condition ("if you were born on…") comes after, in line 2 (see SCRIPT-GUIDE.md §6 "Payoff first").
- **Arc**: someone does something that looks stupid → people laugh / doubt → it gets worse → turn ("You see…")
  → the doubters pay or go silent. For us: Stix tries it and suffers, Bulb is smug, the fact is the twist.
- **Details**: small exact numbers ("every 12 years", "115 moons"), not statistics. Grow things in threes.
  Show the result FIRST, then the reason in 1–3 sentences with an everyday comparison.
- **Ending**: twist, punchline or callback (a loop back to line 1 is great). End 0.1–0.5 s after the last word.
  No goodbye, no "subscribe" line.
- **Pace**: 3.3–3.8 words/s, longest pause ≈ 0.4 s (our `pauseAfter` default 0.3 fits; use 0.8+ only before a punchline).

## 3. Camera grammar (measured on 3 reference shorts, 1080x1920 30 fps)
| Measure | Reference mean | What it means for us |
|---|---|---|
| Hard cuts per video | **1** | Cut only at a place/time change or a punchline |
| Average shot length | **4.2 s** (3.4–5.0) | One "take" carries 2–3 lines |
| Camera moving (>10 % of frame/s) | **77 %** of the time | The camera almost never sits still |
| Any drift (>2 %/s) | **97 %** | Even "holds" creep slowly |
| Moves | one every **2.2 s**, median 1.3 s long | |
| Push-in / pull-back / tilt / pan | 53 % / 22 % / 13 % / 12 % | Push-in is the default move |
| Velocity peak | at ~40 % of the move | Fast start-up, longer soft settle; never linear, never a hard stop |
| Edits that aren't hard cuts | 3–6 frame cross-dissolves | Use a short dissolve for background changes |

Rules:
- Moves land **on the word**: the push-in reaches the face on the key noun/verb.
- Pull-back = reveal (often fast, whip-like), swinging to the next subject.
- Travel subject-to-subject (Stix → Bulb) with a move, not a cut.
- Never hold perfectly still: creep 10–40 % of the frame per second between moves.

**EP001 measured with `scripts/sheet.py`**: published version = 3 hard cuts, motion in 87 % of frames,
camera locked between moves. With the camera upgrade (2026-12-08: creep, key-word push-ins, 40 %-peak easing,
5-frame dissolves) the same script = **0 hard cuts, motion in 95 % of frames**. Applied in `Camera.tsx` + `Episode.tsx`.

## 4. Captions
1–3 words at a time, word-synced, bold with dark outline, centred around 70 % of frame height, never over a face.
Extra text lives INSIDE the world (a sign, a label, a newspaper), not as overlay cards.

## 5. Picture
- Simple characters, **detailed hero object** (the planet, the prop the joke is about gets the most detail and light).
- Something moves in ~90 % of frames; scene/framing change every 1–3.5 s.
- One light direction for the whole video; faces always bright and readable.
- Character shapes: change the *silhouette* to add character, don't add parts. Brows carry the emotion
  (thick at the inner end, tapered tip). Mouths small and slightly off-level read as more alive than centred ones.

## 6. Sound (for Phase 10)
- Master about **−14 to −16 LUFS**, true peak ≤ −1.5 dB. One narrator voice.
- Real recorded SFX only (CC0 / CC BY from Openverse/Freesound), placed **on the exact word** using our word timings.
  Read each sound's title before using it. Keep a `CREDITS.md`; CC BY sounds must be credited in the description.
- Levels measured against the voice: accents **7–14 dB under**, ambience/music bed **20–28 dB under**,
  duck SFX up to 5 dB while someone speaks. A loud hit ON a key word fights the word: move it into a pause.

## 7. Checks before every render
- No head cut by the frame edge, no subject hidden for ≥ 5 frames, no caption over a face.
- Props don't float or sink, hands touch what they hold.
- Then watch the WHOLE preview as contact sheets (`sheet.py`) and read `motion.txt`
  (CUT / POP = something jumps in one frame / FREEZE = nothing moves for 1 s). A few stills hide problems.

## 8. Versions and judging
- Keep every version (v1, v2, v3…), never delete one. Compare versions with **numbers** (length, cuts,
  % moving, loudness, words/s), not opinions.
- Judge round: score characters, world, camera, logic, sound, overall /10 against the reference rules.
  You (the user) decide what to fix. Cartoon magic is allowed; fix only what a viewer would notice.
- Put every improvement into the shared parts (characters, backgrounds, camera, Episode), not into one
  episode's copy, so the next video starts better.
