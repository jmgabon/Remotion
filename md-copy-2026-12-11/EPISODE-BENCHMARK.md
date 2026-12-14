# Episode benchmark (as of 2026-12-11)

Use this to judge every new episode: compare its numbers with the rows below at the **same age**
(~2–3 h, ~1 day). Early numbers move: EP002 went 35.8 % → 40.8 % "stayed" between ~2 h and ~1 day.
At under ~1,000 views, treat differences of 3–5 points as noise.

## 1. YouTube numbers so far

| Episode | Length | Age | Views | Stayed to watch | Avg view | Avg % viewed | Likes (per engaged view) |
|---|---|---|---|---|---|---|---|
| EP001 Jupiter | 34.8 s | first hours | 523 | 39.4 % | 18 s | ~52 % | 4 |
| EP001 Jupiter | 34.8 s | ~1 day | 1,118 | 41.6 % | 17 s | 48.6 % | 7 (0.6 % of views) |
| EP002 Neptune | 27.7 s | ~2 h | 588 | 35.8 % | 15 s | ~54 % | 2 (1.0 %) |
| EP002 Neptune | 27.7 s | ~1 day | – | **40.8 %** | 16 s | **62.5 %** | – |
| EP003 Christmas | 20.7 s | ~3 h | 870 | **32.6 %** | 13 s | 63.0 % | **7 (2.5 %)**, 1 comment, +1 sub |
| EP004 Sale | 23.5 s | – | – | – | – | – | posting Sat 2026-12-12 |

TikTok: EP001 523 views, avg 16.8 s of 34 s, 24.4 % watched to the end, "most viewers stopped at 0:02".

**Targets:** stayed ≥ 70 % (long-term), like rate 3–5 %, curve start > 100 % (rewatches), flat back half.
Compare avg view in **seconds** too: a shorter video gets a higher % without holding people longer.

## 2. How each episode was built

| | EP001 | EP002 | EP003 | EP004 |
|---|---|---|---|---|
| Lines / words | 12 / 85 | 9 / 81 | 9 / 65 | 9 / 66 |
| Words per second | 2.4 | 2.9 | 3.1 | 2.8 |
| Shocking word heard at | 2.48 s ("diapers") | 0.55 s ("DEAD") | 0.58 s ("BROKEN") | 0.00 s ("ONLY") |
| Line 1 ends at | 3.99 s | 2.10 s | 2.58 s | 1.6 s |
| Line 1 emotion | shocked | panicked | worried | panicked |
| Hook card | "24 and still in diapers?!" | "Dead before turning 1?!" | "Why Christmas gets sadder" | "Why you panic-buy" (+ "ONLY 2 LEFT!" on screen) |
| Setup line | inside line 1 | line 2: 13 words, 3.8 s | line 2: 10 words | line 2: 8 words, 2.6 s |
| Loop ending | yes | yes | **no** (callback) | yes |
| Big gag, 2nd half | fall + land | windy fall + land | none (sleigh, snow kids) | screen cues (rush, return, stock) |
| Background changes | 3 | 3 | 0 | 0 (phone screen changes) |
| Cuts / motion | 3 / 87 % | 0 / 98 % | 0 / 100 % | 0 / 100 % |
| Review score | – | – | 8 | 8.5 |
| Format | What if + planet | What if + planet | Why + relatable, seasonal | Why + relatable, dated (12.12) |

## 3. EP002 retention curve (~1 day), matched to its lines

| Time | Line | Curve | Reading |
|---|---|---|---|
| 0–2.1 s | 1 hook | ~128 % → 126 %, flat | hook line holds; start > 100 % = loop rewatches |
| 2.1–5.9 s | 2 setup (13 words) | ~126 % → 100 % | **biggest leak** |
| 6.0–8.9 s | 3 | ~95 % → 80 % | still falling |
| 9.1–13.0 s | 4 (two numbers) | 76 % → 57 % | steady loss |
| 13–18 s | 5–6 | 57 % → 42 % | slow decline |
| 18–26.7 s | 7–9 fall + land + loop | 40 % → 30 % | nearly flat |

Chart reading: chart width ÷ video length = px per second; line times come from `line-XX.json`
word timings ÷ 1.15 (`VOICE_SPEED`) plus each line's `pauseAfter`.

## 4. Lessons so far (still to be confirmed)

1. **The swipe happens on frame 0** (picture, emotion, hook card), before a word is understood.
   Absurd "?!" card + panicked/shocked face (EP001, EP002) beat a calm "Why…" card + worried face (EP003: 32.6 %).
2. **The setup line is where viewers leave, wherever it sits** (EP001 TikTok at 0:02 when line 1 was setup;
   EP002 at 4–7 s when line 2 was setup). Keep it ≤ 8 words, about 2 s.
3. **Loop endings get rewatches** (EP002 curve starts ~128 %). Don't drop the loop.
4. **A big physical gag in the second half keeps viewers** (EP002's last third is almost flat).
5. **Relatable topics earn likes** (EP003 2.5 % per engaged view vs EP002 1.0 %); absurd ones earn the first second.
   Best guess: combine both (relatable topic + absurd card + panicked face).
6. Don't open with math or explanation (it is setup, see 2).

## 5. Open tests

- EP003 ~1-day chart: does the curve start near 100 % (no loop)? Does the shorter setup hold better at 2–5 s?
- EP004: strongest frame 0 + shortest setup + loop. If "stayed" is clearly above 32.6 % at the same age,
  frame 0 / emotion / card is the lever.

## 6. How to redo this comparison (prompt)

> Compare EP0XX to the earlier episodes. Read-only, no changes to any episode. Use this file as the
> benchmark. Steps: (1) from `episodes/<ep>/script.json` + `line-XX.json` compute lines, words, words/s,
> shocking-word time and line-1 end (÷ 1.15); (2) read `out/review/<ep>/motion.txt` for cuts and motion %;
> (3) add the YouTube / TikTok stats I paste, at the same age as the rows above; (4) if I send a retention
> chart, match each drop to the line playing at that second; (5) say which lesson in §4 it confirms or breaks.
