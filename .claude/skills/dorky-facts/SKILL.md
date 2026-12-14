---
name: dorky-facts
description: Make, fix, review or post a Dorky Facts episode (English "What if…" fun-fact Shorts with the stickman Stix and the lightbulb Bulb, built in Remotion in this folder). Use for any episode work - writing or rewriting a script, script.json, voices (ElevenLabs), rendering, reviewing a render, reading YouTube/TikTok retention stats, posting packs - and for adding backgrounds, props or actions to the episode system.
---

# Dorky Facts — episode skill

Channel **Dorky Facts** ("Facts for curious dorks. (That's you.)"): daily fun facts told as a joke, vertical
1080x1920, 30 fps, 20–28 s. Cast: **Stix** (stickman, tries the thing and suffers) and **Bulb** (smug "well,
actually" lightbulb who delivers the facts). Series format: "What if…" (e.g. "Born on Jupiter / Neptune").
Goal: profit, so every episode must be original enough to pass YouTube's "inauthentic content" rule.

## 0. Before anything
1. Read `PROGRESS.md` (status, decisions, file locations). Don't re-explore what it already answers.
2. Read only the doc the task needs:
   | Task | Read |
   |---|---|
   | Script / script.json | `SCRIPT-GUIDE.md` (all fields, writing tips §6) |
   | Hook, camera, captions, sound, judging | `REFERENCE-RULES.md` (the section that fits) |
   | Posting pack / upload | `POSTING-GUIDE.md` |
   | Build phase prompts, daily-work prompts | `CLAUDE-PROMPTS.md` (sections B–C) |
   | Sound licences | `CREDITS.md` |
3. This skill's own references (in `references/` next to this file), read when the step needs them:
   | File | Use it for |
   |---|---|
   | `references/CRAFT.md` | Picking ideas, writing jokes, acting, picture, sound, retention habits (Step 1–2) |
   | `references/DIRECTOR.md` | The shot list: camera, emotion, reaction per line, before script.json (Step 1) |
   | `references/CHECKS.md` | Hard gates for script, picture, sound, posting, channel (Steps 3–6) |
   | `references/JUDGE.md` | Score table, versions table, reading real retention stats (Step 5 + after posting) |
4. Ignore the Filipino/Tagalog defaults in `CLAUDE-PROMPTS.md` §A and in `reference/pinoy-animated-shorts/`
   (method only). PROGRESS.md "Project direction" wins.

## 0b. Locked identity (never change without the user)
- Brand: yellow `#FFD23F`, blue `#3A86FF` (Stix's bow tie), font **Luckiest Guy** (`FONTS.display`), tagline
  "Facts for curious dorks. (That's you.)". Live handle **@DorkyFacts-t5b** (clean handle not picked yet).
  Details: `channel-branding.md`, `branding/`.
- Characters: Stix = round head, crooked round glasses, buck teeth, blue bow tie, stick body (`src/characters/stix/`);
  Bulb = small lightbulb, half-lidded smug eyes (`src/characters/bulb/`). Style: flat colours, line 12/8, no gradients.
- Voices (ElevenLabs **Starter**, commercial OK; never publish free-tier audio): Stix = Erby `n27L8GNoVt7SPUboEQb7`,
  Bulb = Dr. Quibble `RDSy0QN68yhrjuOgqzQ4`, Narrator = Liam `TX3LPaxmHKxFdv7VOQHJ`. Played ×1.15 (`VOICE_SPEED`).
- Music bed "Numskull" + 6 SFX, all automatic (`src/episodes/sound.tsx`). Platforms: YouTube Shorts, TikTok, Facebook Reels.

## 1. The episode steps (one step per session, 🛑 = stop and wait for the user's OK)
| Step | Do | Output |
|---|---|---|
| 1 Script | Idea (CRAFT §1) + facts checked on a primary source, joke per fact, hook rule (§2), then the shot list (DIRECTOR) | `episodes/<ep>/script-draft.md` with `## Fact check` + `## Shot list` 🛑 |
| 2 New assets | Only if the script needs a new background / prop / action (build in shared code, preview a still) | still in `out/preview/` 🛑 |
| 3 script.json | Write it from the shot list, pick the on-screen `"question"` (§2), script gates (CHECKS A), `npm run voice -- episodes/<ep> --dry-run` (show chars + quota) | 🛑 cost OK |
| 4 Voices + render | `npm run voice -- episodes/<ep>`, then render (§3) | `out/<ep>.mp4` 🛑 |
| 5 Review | Picture + sound gates (CHECKS B–C), score + versions table (JUDGE A–B), fixes in one batch | 🛑 user picks fixes |
| 6 Posting pack | Posting gates (CHECKS D), `POSTING-GUIDE.md` template → `episodes/<ep>/posting.md`; on request also `posting-tiktok.md` / `posting-facebook.md` (examples in `episodes/ep001-jupiter/`) | 🛑 user uploads |

After posting: when the user shares stats, read them with JUDGE §C and log them in PROGRESS.md.
Every ~5 episodes: channel gates (CHECKS E).

Folder name: `ep` + 3 digits + topic, e.g. `episodes/ep003-mars/`. Track progress in PROGRESS.md as "Step 1–6"
(build work is "Phase 0–N").

## 2. Script rules (what actually moved our numbers)
- **Payoff first.** The shocking word is heard in the first **0.7 s**; line 1 ends by **~2 s** (≤ 8 words).
  Line 1 = the result, said by Stix about himself ("I'd be DEAD before my first birthday!"). The setup
  ("If you were born on Neptune…") goes in line 2 (Bulb). Line 2 is a clean setup: no "yes" / "so" / "well" confirmation
  words up front (EP005 "Schools banned it, yes." was heard as filler, "yes um", in YouTube's summary). Proof: EP001 TikTok "most viewers stopped at 0:02"
  while line 1 was still saying "If you were…".
- Frame 0 is automatically a close-up of the first speaker (`HOOK_SHOT` in `Episode.tsx`) that pulls back on line 1's
  first "?"/"!" word (max 1.5 s). Line 1 `"camera": "close"` skips that pull-back: the close-up holds (slow creep)
  through the payoff word (since EP003 v5; before, it went close → wide on the payoff word → close). Use `close` on
  line 1; avoid `punch` (keeps the old framing). Strong emotion (`shocked`/`panicked`), the visual gag already on
  (e.g. `"wear": "diaper"` on line 1, not line 3). Hook card text = the same weird thing in other words, 2–5 words.
- **Something to SEE in the first second, not just a face.** "Stayed to watch" is decided by the picture before
  any word is understood. Frame 0 must show the topic in the picture (the hat, the planet, the phone screen), not
  hidden under the hook card, and the payoff word needs an on-screen event (a cue on line 1: `broken`, `stock`…).
  If the topic has no such event yet, build one in Step 2.
- 20–28 s, 6–9 short lines, one number per line. Every fact gets a joke (Stix suffers, Bulb is smug). No list of facts,
  no "Hey guys" / "Did you know", no goodbye line.
- Change camera, emotion or background every 2–3 lines. Loop ending: last line sets up line 1 ("…Because on Neptune…").
  The last line must answer the last fact in plain words (echo its key word: "only saves NEW stuff" → "I want a NEW
  brain!"); a callback joke needs the callback word said ("Dear Santa…"), not a vague hint (EP003 v2 → v3).
- **Comment question on screen, not spoken.** Top-level `"question"` (2–6 words + 👇, e.g. "What's YOUR % now? 👇"):
  text only, pops in at the top over the last line and stays to the end, so the loop line keeps leading into line 1
  and no characters are spent. A viewer must be able to answer it in one line (own number / own story), tied to the
  main fact; the pinned comment asks the same thing. Never add a spoken "comment below" line (breaks the loop).
- **Don't repeat the template.** Each episode needs its own joke structure; don't reuse the same gag beat
  (fall → land, sleep → night) in every episode, and move beyond "Born on [planet]" after a few. Log used facts in PROGRESS.md.
- Facts: write each source URL in `script-draft.md` ("Fact check" section); they go into the description.

## 3. Commands
- Voices: `npm run voice -- episodes/<ep>` (`--dry-run` = cost only, `--yes` = no prompt). Changing a line's text
  regenerates only that line; **inserting** a line renumbers and regenerates everything after it, so prefer
  editing lines in place. Always show the character count and get the user's OK before spending ElevenLabs characters,
  unless the user already asked for that exact change.
- Checker: `checkScript` in `src/episodes/script.ts` (not run by `npm run voice`; the render's metadata step also runs it).
- Render: put `{"episode":"<ep>"}` in a JSON file, then `npx remotion render Episode out/<ep>.mp4 --props=<file>`
  (~40 s). User's own one-click: `make-video.bat`, `preview.bat`.
- Stills: `npx remotion still Episode out/<folder>/f<N>.png --frame=<N> --props='{"episode":"<ep>"}'`.
- `out\` inventory (read-only, deletes nothing): double-click `inventory.bat` (or `.\scripts\out-inventory.ps1`; add `-Duplicates` to hash the mp4s). The voice step never makes a video — every mp4 in `out\` is a `remotion render` / `remotion still` run (finals, kept `-vN` versions, `-raw` loudnorm copies, review/phase test clips).
- Studio: `npm run dev` (launch config `remotion-studio`). From PowerShell the user runs `.\make-video.bat` / `.\preview.bat`.
- Edit episodes in `episodes/<ep>/`; `public/episodes/<ep>/` is a generated copy (made by `npm run voice`).
- Word timings in `line-XX.json` are at voice speed 1.0; on screen they play at ×1.15 (`VOICE_SPEED`), so divide by 1.15.

## 3b. Known limits and gotchas
- What a script can use today (backgrounds incl. `earth-snow-day/night`, `shop-app` with screen cues `stock`/`rush`/`return` and `school` with board cues
  `ban`/`kid`/`tall`/`news`/`grave`/`cross`, emotions, gestures incl. `sixSeven`, `action` fall/land,
  `wear` diaper / santa-hat, top-level `extras` christmas, `cue` sleigh / broken / shop / school cues, `sfx`, `endCard`, `question`):
  `SCRIPT-GUIDE.md` §3–4. Not built yet: props cake / alarm clock, sink/squish actions, "Neptune age" counter.
- A `zoom`/`close` camera persists into the next line: add `"camera": "wide"` to show both characters again.
- `punch` keeps the previous framing (can cut the speaker off). Bulb's `point` hand looks like a fork (prefer dot).
- The landing (fall → ground scene) shows as a big POP in `motion.txt`: expected.
- New sound: read its title + licence page, CC0 / CC BY only, add a row to `CREDITS.md`; Freesound files often start
  with silence → set a `trim`.
- Background extras (`src/backgrounds/extras/`): tiny generic stick people (`Mini`, never Stix's look) in scene slots
  `sky` / `behind` (behind the far hill) / `far` (on it). Keep them out of the middle (Stix x 90–590, Bulb ~820,900),
  mostly above the captions (y 1170–1370), small and slow. New sets go in `SceneExtras.tsx` + `EXTRAS`.
  Bulb zoom shots blow the far hill up ~3x (view ≈ x 640–1000): anything near x 710–930 lands on Bulb's body, so keep
  extras at x ≤ 650 or ≥ 985 there (EP003 v1 popper at x 780 sat on Bulb). Time a gag to a line with `"cue"` (e.g.
  `"cue": "sleigh"`), not hard-coded frames: line timing moves whenever a pause or voice changes.
- Hook card (`HookCard`): font shrinks (down to 100 px) until the hook fits on 2 lines; a 3-line card reached y ~650
  and hid the Santa hat on EP003's frame 0. Still keep hooks short (2–5 words).
- `"cue": "broken"` (snow backgrounds, no `extras` needed): on the line's key word the pine's 9 lights pop out with
  sparks (one every 2 frames, + a pop sound) and the star wobbles, falls and lands in the snow by the trunk (~1.3 s
  after the word); the tree stays dark for the rest of the episode (frame 0 shows it whole again on the loop).
  On a Stix close-up the fallen star sits at screen y ~1830, under the Shorts UI: the fall is the gag, not the rest pose.
- On-screen `question` (`QuestionCard` in `Cards.tsx`): top band y ~200–470, the hook card's spot. It pops in on the
  last line's first frame, often while the camera is still swinging back to wide, so Stix's hat can pass its lower
  edge for a few frames (EP003 v4, ~17.9 s): transient, OK. Too long a question wraps to 2 lines and grows the pill
  down towards the faces; keep 2–6 words. With `cast.bulb: "top"` it would sit on Bulb (checker warns).
- `shop-app` screen (measured on the EP004 render): the hook card covers screen y ~170–490 for 1.7 s, so the frame-0
  gag sits at scene y ~650 (just above Stix's head). The Bulb zoom is ~2.35x (view ~x 590–1050, y 560–1380: the camera
  pushes in until Stix is out of shot), and its slow creep tightens it to ~x 640–1020, y 620+ by the key word, so
  anything Bulb's lines need goes in x 650–1000, y 620–755 (a pop-up drawn outside the screen clip can stick out
  over the phone's edge, like the `cookies` card). Check new layouts
  on a real render, not on estimated crops. New screen states go in `src/backgrounds/shop/ShopApp.tsx` + `SHOP_CUES`.
- `school` board (measured on the EP005 stills): the chalkboard is scene x ~46–1034, y ~96–1230 and both characters stand on
  it, so the only free chalk space is what the actors don't cover. On Stix's line-1 `close` (1.6x → scene x 2–677) his raised
  `sixSeven` palm sweeps x 59–211 and 469–623, y 832–1064 at the bob peak, so the whole column right of his head is unreadable
  there; the one safe stamp strip is **left of his head**, `Z_BAN` = x 84–188, y 635–701 (`Classroom.tsx`, 33 px above
  his head's left burst rays — they sweep y 735–795 there and cut the word when the stamp sits lower — and 130 px left of
  the music staff, which starts at x 318). Board drawings that only need the `wide` shot
  (the `news` card) go above y 700 in x 190–620. New board states go in `src/backgrounds/school/Classroom.tsx` + `SCHOOL_CUES`.
- True peak over −1.0 dBTP after render: Remotion's ffmpeg has no `alimiter`; use its `loudnorm` as a limiter on
  the finished file (video copied, see CHECKS C), keep the unlimited file as `out/<ep>-vN-raw.mp4`.
- vidIQ research tools cost credits (ask first); no YouTube channel is authorized there, so retention comes from the user's screenshots.

## 4. Review (look before you claim)
- `python scripts/sheet.py out/<ep>.mp4 0.5` → contact sheets + `motion.txt` in `out/review/<ep>/`. Read every sheet;
  never dozens of single frames.
- Check: payoff-word time and Stix's size on frame 0, words/s, hard cuts (target ~0–1), motion % (≥ 90), no caption
  over a face, no head cut by the edge, POP/FREEZE lines in motion.txt (the big POP at the landing is known).
- Score /10 (story, characters, world, camera, sound, overall) with timestamps. The user picks the fixes.
- Retention stats from the user: judge "viewed vs swiped away" (target ≥ 70 % stayed), where the curve drops,
  avg % viewed and like rate (target 3–5 %), not raw views. Write every stat into PROGRESS.md with the date.
  Baseline EP001: YouTube 41.6 % stayed, 48.6 % avg viewed; TikTok drop at 0:02, 24.4 % full watch.

## 5. Always
- **Keep every version**: before overwriting, copy `script.json` → `script-vN-…json`, old audio → `vN-audio/`,
  old video → `out/<ep>-vN.mp4`. Compare versions with numbers.
- Put improvements into shared code (`src/characters`, `src/backgrounds`, `src/animations`, `src/episodes`), not one
  episode, so the next one starts better. EP001 stays as published (never re-upload an episode).
- Original characters, voices and art only; no voices imitating famous characters; CC0 / CC BY sounds only
  (CC BY → credit line in the description, see `CREDITS.md`).
- Never post, upload or spend money for the user. The user uploads with the POSTING-GUIDE.md checklist
  (settings: made for kids No, altered content No, Education, English; replies in character "🤓 Stix:" / "💡 Bulb:").
- Light effects only (i5 / 16 GB PC): no heavy blur or glow.
- End of every task: update `PROGRESS.md` (what was done, files, what's next), and any guide whose rule changed.
