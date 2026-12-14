# CLAUDE.md — Dorky Facts (Remotion)

This folder is the **Dorky Facts** channel studio: English "What if…" fun-fact Shorts with Stix (stickman) and
Bulb (lightbulb), rendered with Remotion at 1080x1920, 30 fps.

## Follow the skill
For **any** episode work (script, script.json, voices, render, review, stats, posting pack, new background/prop/action),
load and follow the project skill **`dorky-facts`** (`.claude/skills/dorky-facts/SKILL.md`) before doing anything else.
Its rules win over older docs when they disagree; if you change a rule, update the skill too.

## Always, in every session
1. Read `PROGRESS.md` first. Its "Project direction" overrides the Filipino/Tagalog defaults in `CLAUDE-PROMPTS.md`
   and in `reference/pinoy-animated-shorts/` (that kit is a reference: method and numbers only, never copy it).
2. Stop at every 🛑 step and wait for the user's OK. Do only the task asked.
3. Before calling an episode step done, run that step's gates in the skill's `references/CHECKS.md`.
   Hook rule: payoff word in the first 0.7 s, line 1 done by ~2 s, setup in line 2 (details in the skill §2).
4. Keep every version (scripts, audio, videos). Never re-upload or overwrite a published episode.
5. Ask before spending ElevenLabs characters or anything that costs money. Never post or upload for the user.
6. Watch videos as contact sheets (`python scripts/sheet.py <video> 0.5`), not dozens of single frames.
7. End of every task: update `PROGRESS.md` and any guide whose rule changed (`SCRIPT-GUIDE.md`,
   `REFERENCE-RULES.md`, `POSTING-GUIDE.md`, `CLAUDE-PROMPTS.md`, the skill).

## Credits that must never be skipped
- **HUSS HUSS HUSS sound** (`public/sfx/stix-huss.mp3`, or any other take of the huss rhythm): every time it is used
  in a video, credit **@larpniverse** in the description of every platform's posting pack, e.g.
  `"Huss huss huss" meme by @larpniverse (TikTok)`. Use only our own Stix-voiced version, never the original clip,
  a remix or a downloaded recording.
