# Script Guide — how to write a Dorky Facts episode

One episode = one folder in `episodes/` with one file: `script.json`.
Example: `episodes/ep001-jupiter/script.json` (copy it to start a new one).

## 1. Make the folder

```
episodes/ep002-your-topic/script.json
```
Folder name: `ep` + 3-digit number + short topic, no spaces.

## 2. Copy this template

```json
{
  "title": "What if you lived on the Moon?",
  "hook": "Moon life?!",
  "background": "space",
  "cast": { "stix": "left", "bulb": "right" },
  "lines": [
    { "character": "stix", "text": "First line = the hook. Make it weird.", "emotion": "shocked", "camera": "punch" },
    { "character": "bulb", "text": "Short smug reply.", "react": "angry", "camera": "close" },
    { "character": "stix", "text": "Fact, then the joke.", "emotion": "worried", "gesture": "shrug", "camera": "wide" },
    { "character": "stix", "text": "Punchline. Stay dorky.", "emotion": "happy", "gesture": "thumbsUp", "background": "earth-day" }
  ]
}
```

Only `character` and `text` are required on a line. Everything else is optional.

## 3. The top part

| Field | What it does | Values |
|---|---|---|
| `title` | Episode name (used for the hook if there is no `hook`) | any text |
| `hook` | Big text on screen for the first 2 seconds. Keep it 2–5 words | any text |
| `background` | Scene at the start | `space` (Jupiter shown) · `space-neptune` (Neptune shown) · `jupiter-day` · `jupiter-night` · `neptune-day` · `neptune-night` · `earth-day` · `earth-night` · `earth-snow-day` · `earth-snow-night` (snow on the ground, falling snow, a decorated pine with twinkling lights) · `shop-app` (indoor: a giant phone behind the cast showing a generic "12.12 SALE" shop page with "ONLY 2 LEFT!", a mystery gadget, a sold counter and a BUY NOW button; acts out the `stock` / `rush` / `return` cues) · `phone-feed` (the same giant phone, showing a generic short-video app we drew: a fake "black box" Jupiter video with REC/2011 text on the screen, a caption, heart/comment/share rail; acts out the `reveal` / `clips` / `survivor` / `juno` / `years` cues) · `school` (a classroom: a chalkboard fills the wall behind both characters, Stix standing in front of it; the board draws the school `ban` / `kid` / `tall` / `news` / `grave` / `cross` cues) |
| `cast` | Who is on screen and where. Leave someone out to hide them | stix: `left` · `center` · `right` — bulb: `left` · `right` · `top` |
| `endCard` | `"none"` = no ending card, the video stops right after the last line (use it when the last line loops back into the first) | `show` (default) · `none` |
| `question` | **Optional.** On-screen comment question, **text only** (no voice, 0 ElevenLabs characters). Pops in at the top of the screen (the hook card's spot, above every face and the captions) when the last line starts, held to the last ~3 s, in a blue pill with yellow letters, and stays to the very last frame, so the loop ending still works. With an ending card it stops where the card starts. 2–6 words, answerable in one line, ideally with the viewer's own number; end with 👇. The pinned comment asks the same question. Not with `cast.bulb: top` (Bulb stands there) | any short text, e.g. `"What's YOUR % now? 👇"` |
| `ending` | Button text on the ending card (default "Follow for more!") | any short text |
| `extras` | Little background characters doing their own thing behind the cast (Earth scenes only). `christmas` = a sleigh flies past the moon every 10 s (or only on lines with `"cue": "sleigh"`), two kids have a snowball fight on the far hill, and on every third throw one ducks and a head popping up behind him gets hit | `none` (default) · `christmas` |
| `tape` | **Optional.** The fake VHS "tape" look over the whole video: blinking red REC ● + `TAPE 01`, a `NOV 21 2011` date stamp, a running timecode, `▶ PLAY SP`, `JUPITER / CAM 02`, thin scanlines, corner brackets and a small jitter burst whenever the tape cuts in. It is screen decoration only (no heavy blur/noise, cheap to render) | `true` · left out (default) |

`tape` + a `phone-feed` line work together: while the background is `phone-feed` the tape shrinks into the phone screen (the "recording" is revealed as a video) and it grows back with the next background switch, so an episode can start and end inside the tape and loop.

Don't put Stix and Bulb on the same side. Stix on `right` turns to face the middle.

## 4. Each line

| Field | What it does | Values |
|---|---|---|
| `character` | Who says it | `stix` · `bulb` · `narrator` (off screen voice) |
| `text` | What they say. This is what the voice reads | text |
| `emotion` | Speaker's face **from this line on** (until another emotion) | `neutral` · `happy` · `worried` · `angry` · `shocked` · `confused` · `panicked` (falling / total disaster) |
| `react` | The *other* character's face from this line on | same as emotion |
| `action` | Stix's whole-body move. `fall`: knees buckle during the line, he drops through the floor on its **last word**, then keeps falling (sky streams past, panicked face) until another action. `land`: falls in from the sky (with this line's `background`) and lands just **before** the line; the line's emotion and gesture start at touchdown. `none`: stand normally | `fall` · `land` · `none` |
| `gesture` | Stix's arm move while the line plays (Stix only) | `point` · `shrug` · `facepalm` · `thumbsUp` · `headTilt` · `sixSeven` (both palms up in front of his chest, hands bobbing up and down out of phase — the "6-7" meme) |
| `camera` | Camera **from this line on** | `wide` (pull back to the whole scene) · `zoom` (push in on the speaker, **arrives on the key word**: the first number, else a SHOUTED word, else the last word) · `close` (fast close-up on the face) · `punch` (one quick hit, framing stays) |
| `background` | Switch the scene from this line on | same as the top `background` |
| `wear` | What Stix wears **from this line on** (any speaker's line). While he wears the diaper, subtitles move up into the sky so they don't cover it (a hat or helmet doesn't move them). Put it on line 1 to have it on from the first frame | `diaper` · `santa-hat` · `helmet` (round space helmet: glass bubble, rim, antenna with a light; his glasses and teeth still show through) · `none` (takes it off) |
| `pauseAfter` | Seconds of silence after the line (default 0.3) | 0 – 5, e.g. `0.8` for a beat before a punchline |
| `sfx` | **Optional, usually leave it out** (sounds are automatic). `none` = no automatic sounds on this line; a name = add that sound on the line's key word | `none` · `hit` · `pop` · `whoosh` · `fall` · `land` |
| `cue` | **Optional.** A background moment timed to this line. `sleigh` (needs top-level `extras: christmas`) = the sleigh flies over the wide shot, then dives in just above Bulb while this line plays; once any line has a cue, the every-10-s passes stop. Shop-app screen cues (need the `shop-app` background, no `extras`): `stock` = "ONLY 2 LEFT!" flashes and shakes during the line; `rush` = the sold counter races to 10K+ and SOLD! tags pop around the gadget; `return` = the screen slides over to a RETURN REQUEST page ("Reason: PANIC-BOUGHT", "SENT BACK!" stamp) and stays until the next screen cue; `cookies` = a card pops out over the phone's edge with a full cookie jar ("MEH"), which drops to 2 cookies + an "ONLY 2!" tag on the line's key word (SHOUT it, e.g. "TWO"). Tree cue (needs an `earth-snow-day` / `earth-snow-night` background, no `extras`): `broken` = on the line's key word (SHOUT it, e.g. "BROKEN!") the Christmas tree's lights pop out one by one and its star falls off into the snow; it stays broken for the rest of the video. School board cues (need the `school` background, no `extras`): `ban` = a red BANNED stamp slams onto the board on the key word and stays for the rest of the video; `kid` = a chalk phone playing the clip, the stick kid with both palms up and arrows for the hand bob; `tall` = a height chart, the kid's head exactly on the 6'7" mark, plus a basketball; `news` = a chalk newspaper (`THE DAILY` / `PM CAUGHT`) with a silhouette doing the gesture — drawn above Stix's head, so it reads in the `wide` shot; `grave` = a tombstone `R.I.P. 67 2024-26`; `cross` = the red stroke that crosses out the circled 67 on the base board. Each new drawing erases the previous one, so the board never repeats itself. Phone-feed cues (need the `phone-feed` background, no `extras`): `reveal` = a "1.5M VIEWS" pill pops in next to the app's rail while the video itself already shows the key monsters flying at Jupiter (the pull-back on the line reveals the keys are just clip content); `clips` = 3 clip cards (soundwave, gamer chair, rocket) snap together into one video on the key word; `survivor` = 3 comment bubbles ("CaseOh lived!!") pop in and the heart flips to 13K; `juno` = the video crossfades to our drawn Juno probe (3 solar wings) and stays; `years` = a `2011 → 2016` timeline draws with a tiny Juno crawling along it. Key monsters (need a space background: `space` / `jupiter-day` / `jupiter-night`, no `extras`): `keys` = our own silly-angry keys close in around Stix's helmet from both edges — the episode's **first** `keys` cue is the 4-key swarm (visible on frame 0), every later one is a single key peeking in from the right (use it for a loop's jingle) | `sleigh` · `stock` · `rush` · `return` · `cookies` · `broken` · `ban` · `kid` · `tall` · `news` · `grave` · `cross` · `reveal` · `clips` · `survivor` · `juno` · `years` · `keys` |

Narrator lines: `emotion` and `gesture` go to Stix (he acts it out). Nobody's mouth moves.

## 5. What happens automatically
- Hook card (first 2 s, full size from the very first frame), subtitles word by word, lip-sync, blinking, idle motion.
- Camera never sits still: between moves it slowly creeps in on the face (+3 %/s, max +12 %). Background changes cross-dissolve over 5 frames instead of a hard cut.
- Line 1 starts on frame 0: no silent lead-in.
- Ending card (Dorky Facts + tagline + button, 2.5 s). Stix gives a thumbs up, Bulb smiles.
- Video length = voices + pauses. No timing to write.
- Sound (Phase 10): bass hit on frame 0, whoosh on quick camera moves (`close`, `wide`, swings) and background changes, slide whistle on `fall` (+ wind on Neptune), thud on `land`, music "Numskull" ducked under the voices. Files + licenses in `CREDITS.md`. If the episode has a `fall` line, the CC BY credit line from `CREDITS.md` must go in the description.

## 6. Writing tips (for views)
- **Line 1 is the hook.** Weird, specific, under 3 seconds: "You'd still be in diapers at 24."
- **Payoff first, setup second** (EP001 TikTok retention: "most viewers stopped at 0:02"; at 0:02 the subtitles had only reached "If you were…"):
  - The shocking word (DEAD, DIAPERS, TWO…) must be heard in the first **0.7 s**, and line 1 must be finished by **~2 s** (≈ 8 words max).
  - Line 1 = the result, said by Stix about himself: "I'd be DEAD before my first birthday!" not "Born on Neptune? You'd die before…". The *where/why* ("If you were born on Neptune…") goes in line 2 (Bulb).
  - Line 1 camera = `close`, not `punch` (punch keeps the wide framing, so Stix stays small). With `close` the frame-0 close-up holds for the whole line, so the payoff word lands on Stix's big face.
  - Give the payoff word something to **see**: a line-1 `cue` (e.g. `broken`, `stock`) so the screen changes on that word, and make sure frame 0 already shows what the episode is about (hat, planet, phone), not only a face.
  - Loop ending: the last line sets up line 1 ("…Because on Neptune…" → "I'd be DEAD…").
- **Ask for comments on screen, not out loud** (likes + comments were under 1 %, target 3–5 %): put the call-to-action in the top-level `"question"` (text only), never in a spoken line. A spoken "Comment below!" would break the loop ending and cost characters; the on-screen question shows over the last line and the loop stays. Make it one a viewer answers in one line with their own number or story ("What's YOUR % now? 👇", not "Did you like it?"), tied to the episode's main fact, and use the same question as the pinned comment.
- **Win the first second** (EP001: ~60% swiped away before the joke started):
  - `hook` card text and line 1 should say the same weird thing in different words.
  - Give line 1 something to *see* straight away: a strong `emotion` (shocked/panicked), `"camera": "punch"`, and the visual gag already on (e.g. `"wear": "diaper"` on line 1, not line 3).
  - No warm-up lines ("Hey guys", "Did you know…"). Start in the middle of the problem.
- **Aim for 20–28 seconds** = about 6–8 short lines. Shorter episodes get a higher % watched; cut any line that isn't a fact or a joke.
- Every fact needs a joke angle (Stix suffers, Bulb is smug). Not just a list of facts.
- Change something every 2–3 lines: camera, emotion or background.
- Want something to happen mid-sentence (like the sky turning to night)? Split it into two lines.
- Before a `land` line give the previous line `"pauseAfter": 0.9` so the fall + landing has time before the words start.
- Check every fact (NASA, etc.) and note the source in the folder (e.g. `facts.md`).

## 7. JSON gotchas
- Text in straight double quotes `"..."`. Inside the text use `'` (apostrophe) freely; a `"` must be written `\"`.
- Comma between lines, **no comma after the last line**.
- If the video shows a red error, it lists exactly which line and field is wrong.

## 8. Make the voices + preview
```
npm run voice -- episodes/ep002-your-topic --dry-run    (shows the ElevenLabs cost, spends nothing)
npm run voice -- episodes/ep002-your-topic              (asks y/n, then makes the voices)
npm run dev                                             (Studio → "Episode" → set episode to ep002-your-topic)
```
- Changed only emotions/camera/etc.? Run `npm run voice` again anyway: it's free (no text changed) and copies the new script to the video.
- Changing a line's **text** re-makes that line's voice (costs characters).
- **Adding or removing a line in the middle shifts every line after it → they all get re-made.** Add new lines at the end while testing, or plan the script fully before making voices.
- Free option: record your own `line-05.mp3` and drop it in the folder (see PROGRESS.md, manual mode).

## 9. Make the video (no typing)
Double-click these in the project folder:
- **`make-video.bat`** → type the episode's number → it makes any missing voices, then renders `out\<episode>.mp4` (~40 s for a 30 s video) and opens the folder.
  - If new or changed lines need voices, it shows the ElevenLabs cost and asks **y/n** first. Nothing changed = free, no question.
  - Answer **n** = it stops, nothing spent, no video.
  - "STOPPED: …" = read the message above it (usually a typo in `script.json`), fix, run again.
- **`preview.bat`** → type the number → Remotion Studio opens in your browser with that episode. Click **Episode** on the left if it isn't showing, Space = play. Close the black window to stop.
  - Edited `script.json`? Run `make-video.bat` (or `npm run voice`) first so the preview gets the new version.
