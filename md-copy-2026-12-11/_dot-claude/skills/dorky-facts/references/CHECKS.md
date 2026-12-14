# Checks — gates before render and before posting

Adapted from the Pinoy kit's `06_CHECKS.md` ("no render while a hard gate fails"). Their framing checker found
7,906 errors in one version and 0 in the next; ours are checked from word timings, the checker and contact sheets.
**Hard gate** = fix before moving on, or the user accepts a written waiver (note it in PROGRESS.md).
**Warning** = mention it, the user decides.

## A. Script gates (Step 1 / Step 3, before spending voice characters)
| Gate | Hard / warn | How |
|---|---|---|
| `checkScript` passes | hard | the render/Studio metadata step runs it; or run it via esbuild |
| Payoff word heard ≤ 0.7 s, line 1 ≤ ~8 words | hard | read it aloud; after voicing: `line-01.json` word `start` ÷ 1.15 |
| Line 1 ends ≤ ~2.1 s | hard | `line-01.json` `durationSec` ÷ 1.15 |
| Total 20–28 s | warn (> 30 s = hard) | `npm run voice --dry-run` + render length |
| Every fact has a primary source in `script-draft.md` | hard | `## Fact check` section |
| One number per line, every fact has a joke | warn | read the table |
| No repeated beat from earlier episodes (same gag, same structure) | hard | compare with earlier `script-draft.md` files |
| A new problem / reveal / joke at least every ~7 s | warn | shot list (DIRECTOR.md) |
| Hook card 2–5 words, says the same thing as line 1 in other words | warn | |
| On-screen `question` set: 2–6 words, answerable in one line (own number / story), tied to the main fact; no spoken call-to-action line | warn | `checkScript` warns outside 2–6 words |

## B. Picture gates (Step 4–5, on the render)
Run: `python scripts/sheet.py out/<ep>.mp4 0.5` → read EVERY sheet in `out/review/<ep>/` + `motion.txt`.
| Gate | Hard / warn |
|---|---|
| Stix's face big and readable on frame 0 | hard |
| Frame 0 shows the topic in the picture (hat / planet / screen), not hidden by the hook card | hard |
| Payoff word lands on a steady close shot (no pull-back or camera bounce in the first 2 s) with an on-screen event | warn |
| No head/face cut by the frame edge (except a deliberate close-up crop) | hard |
| No subtitle over a face | hard |
| No speaker hidden or off screen while talking ≥ 5 frames | hard |
| Props on the body where they belong (diaper on, nothing floating) | hard |
| `FREEZE` in motion.txt (nothing moves for 1 s) | hard |
| Motion ≥ 90 % of frames, hard cuts ≤ 1 | warn |
| `POP` lines: check each by eye (the landing POP is known/OK) | warn |
| Background changes ≤ 3, each on a place/time change or punchline | warn |
| `question` readable on the sheets (whole pill in frame, emoji drawn), not over a face or the captions, on screen ≥ 2 s, last frame still loops into frame 0 | hard (if set) |

## C. Sound gates
Measure (Remotion's own ffmpeg; it needs an audio-only output, `-f null` fails):
```
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -hide_banner -i out/<ep>.mp4 -vn -af loudnorm=print_format=summary -f wav -y %TEMP%/loud.wav
```
Read "Input Integrated" and "Input True Peak".
True peak too hot (> −1.5 dBTP)? Fix the finished file without re-rendering (Remotion's ffmpeg has no `alimiter`;
`loudnorm` has a true-peak limiter; video is copied). Measured on EP004 v4: −16.8 / −0.8 → −16.5 / −2.0, LRA 3.6 → 3.5:
```
node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe -i out/<ep>-raw.mp4 -c:v copy -af "loudnorm=I=-16.8:TP=-2.0:LRA=11,aresample=48000" -c:a aac -b:a 320k out/<ep>.mp4
```
| Gate | Hard / warn |
|---|---|
| Loudness −14 to −17 LUFS | warn |
| True peak ≤ −1.5 dBTP | warn (> −1.0 = hard) |
| Every sound file listed in `CREDITS.md`; CC BY line in the description if the whistle plays | hard |
| No SFX hit on top of a key word (move it into a pause) | warn |
| Voices from the paid ElevenLabs plan | hard |
Measured 2026-12-09: EP002 v3 = −17.2 LUFS, true peak −1.3 dBTP (slightly hot; `MASTER` in `sound.tsx` could drop ~0.3 dB).

## D. Posting gates (Step 6)
| Gate | Hard / warn |
|---|---|
| Title ≤ 60 chars, hook first, paid off by the video | hard |
| Description written fresh (not the last one with the topic swapped), sources + credit line | hard |
| Settings: made for kids No, altered content No, Education, English | hard |
| Same-day cross-post to TikTok / Facebook uses the original MP4, not a downloaded copy | warn |

## E. Channel gates (YouTube "inauthentic content")
Check every ~5 episodes, and before applying to the Partner Program:
- Do the last 5 episodes differ in joke structure, places, gags and visuals, not just the topic word?
- Is there visible human work per episode (script drafts, fact checks, versions)?
- Posting pace ≈ 1 a day, no batches of near-identical uploads?
If two answers are "no", plan a format change before the next episode.
