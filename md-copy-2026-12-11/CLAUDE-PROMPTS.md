# Claude + Remotion Cartoon Video — Prompt Playbook

> **Since 2026-12-09:** `CLAUDE.md` (loaded automatically) + the project skill `dorky-facts`
> (`.claude/skills/dorky-facts/SKILL.md`) hold the current rules. Section A below is the original master prompt;
> you no longer need to paste it. The Section B/C task prompts still work. Typing `/dorky-facts` loads the skill.
> The skill adds a shot list (`references/DIRECTOR.md`), hard gates (`CHECKS.md`), a judge round (`JUDGE.md`) and
> craft rules (`CRAFT.md`) to the C0 steps below.

How to use this file:
1. Start every new Claude session by pasting the **Master Prompt** (Section A).
2. Then paste **one** phase prompt (Section B) or daily-work prompt (Section C).
3. Claude works through the checklist and **stops at every 🛑 STOP**. Nothing continues until you reply `OK` (or tell it what to fix).
4. One phase per session = lower Claude usage.

---

## A. Master Prompt (paste at the start of EVERY session)

```
You are helping me build and run a cartoon video system using Remotion in this folder.

PROJECT FACTS
- Style: flat 2D cartoon, simple characters (big round heads, pill-shaped bodies, thin limbs),
  Filipino everyday settings (sari-sari store, jeepney, school, bahay).
- Characters and branding must be 100% ORIGINAL. Never copy another creator's characters, logo or look.
- Format: vertical 1080x1920, 30fps, MP4. Language: Tagalog/Taglish.
- Voice: ElevenLabs. One MP3 per dialogue line. API key lives ONLY in .env — never ask me to paste it in chat.
- Rendering happens on my PC (Intel i5, 16GB RAM). Avoid heavy blur/glow effects.

RULES
1. Read PROGRESS.md first. Do not re-explore the whole project if PROGRESS.md answers it.
2. Do ONLY the phase/task I give you. Do not start the next phase.
3. Follow the checklist in order. At every 🛑 STOP: stop, show me what to check, and wait for my "OK".
4. Keep usage low: small targeted edits, no rewriting whole files, no long explanations.
   Do not render full videos unless I ask — use short preview renders or stills.
5. Never install paid services, post online, or spend money without asking me.
6. At the end of the task, update PROGRESS.md: what was done, file locations, what's next.
7. Quality bar = REFERENCE-RULES.md (hook, camera, captions, sound numbers). Read the section that fits the task.
8. To watch a video, use contact sheets (python scripts/sheet.py <video> [0.5]), never dozens of single frames.
9. PROGRESS.md "Project direction" overrides the defaults above (English, fun facts, stickman cast Stix + Bulb).
10. Hook rule (from our own retention data): the payoff word is heard in the first 0.7 s, line 1 ends by ~2 s,
    the setup comes in line 2. Check it with the word timings in line-01.json before rendering.
```

---

## B. Build Phases (do once, in order)

### Phase 0 — Setup
```
TASK: Phase 0 — Setup
[ ] Check if Node.js LTS is installed; if not, tell me the install command and wait.
🛑 STOP — confirm Node is installed.
[ ] Create a Remotion project (blank TypeScript template) in this folder.
[ ] Create folders: src/characters, src/backgrounds, src/animations, src/episodes,
    public/audio, episodes/, out/
[ ] Create PROGRESS.md and .gitignore (include .env and out/).
[ ] Start Remotion Studio so I can see the blank preview.
🛑 STOP — I confirm the preview opens in the browser.
[ ] Update PROGRESS.md.
```

### Phase 1 — Characters
```
TASK: Phase 1 — Characters
Characters I want: [describe 2–3 original characters: name, age, outfit, personality]
[ ] Propose a short style guide (colors, line thickness, proportions). 
🛑 STOP — I approve the style guide.
[ ] Build character #1 as an SVG component made of parts:
    head, hair/hat, eyes, eyebrows, mouth, body/outfit, arms, legs.
[ ] Render ONE still image of it to out/preview/.
🛑 STOP — I review the still and request changes.
[ ] Build the remaining characters reusing the same parts system.
[ ] Render one still with all characters side by side.
🛑 STOP — I approve all characters.
[ ] Update PROGRESS.md.
```

### Phase 2 — Backgrounds
```
TASK: Phase 2 — Backgrounds
Backgrounds I want: [e.g. sari-sari store, jeepney interior, classroom]
[ ] Build background #1 as a component (flat shapes, light shading only).
[ ] Render a still with characters standing in it.
🛑 STOP — I review.
[ ] Build the remaining backgrounds the same way. Render one still each.
🛑 STOP — I approve.
[ ] Update PROGRESS.md.
```

### Phase 3 — Animations & Expressions
```
TASK: Phase 3 — Animation library
[ ] Idle: subtle body bob + random blinking.
[ ] Emotions: neutral, happy, worried, angry, shocked, confused
    (eyebrows + eyes + mouth + extras like sweat drop, anger mark, "?" ).
[ ] Gestures: head tilt, arm point, facepalm, shrug.
[ ] Camera: slow zoom-in, punch zoom, pan between characters.
[ ] Render a 5–10 second test clip showing all of them.
🛑 STOP — I review the test clip and list fixes.
[ ] Apply fixes in ONE batch. Re-render test clip.
🛑 STOP — I approve.
[ ] Update PROGRESS.md.
```

### Phase 4 — Voice Pipeline (ElevenLabs)
```
TASK: Phase 4 — Voice pipeline
[ ] Create .env.example with ELEVENLABS_API_KEY and a voice ID per character.
[ ] Tell me to create .env myself and paste my key there (NOT in chat).
🛑 STOP — I confirm .env is filled in.
[ ] Write a script that reads an episode script file and, per line, calls ElevenLabs
    "with timestamps", saving line-XX.mp3 + line-XX.json (word timings) into the episode folder.
[ ] Skip lines that already have audio (so I don't waste ElevenLabs characters).
[ ] Print total characters used before generating and ask for y/n confirmation.
[ ] Test with a 2-line sample script.
🛑 STOP — I listen to the 2 MP3s and confirm.
[ ] Also support MANUAL mode: if I drop MP3s in the folder myself, use those instead.
[ ] Update PROGRESS.md.
```

### Phase 5 — Lip-sync & Subtitles
```
TASK: Phase 5 — Lip-sync & subtitles
[ ] Mouth opens/closes based on the audio loudness of the speaking character only.
[ ] Subtitles from the word timings: big bold text, safe area (not covering faces
    or the bottom app buttons), current word highlighted.
[ ] Render the 2-line sample as a short preview.
🛑 STOP — I review timing, mouth movement and subtitle look.
[ ] Apply fixes in one batch.
🛑 STOP — I approve.
[ ] Update PROGRESS.md.
```

### Phase 6 — Episode Template & Script Format
```
TASK: Phase 6 — Episode template
[ ] Define a simple script format (episodes/epXX/script.json) with:
    title, background, characters + positions, and lines
    (character, text, emotion, gesture, camera move, pause after).
[ ] Build a component that turns any script + audio folder into a full video automatically:
    hook title card (first 2s), scenes, subtitles, ending card.
[ ] Write a short guide SCRIPT-GUIDE.md so I can write scripts myself.
🛑 STOP — I review the format and guide.
[ ] Update PROGRESS.md.
```

### Phase 7 — One-Click Button
```
TASK: Phase 7 — One-click make-video
[ ] Create make-video.bat: asks for episode folder → generates missing voices →
    renders the MP4 to out/epXX.mp4.
[ ] Create preview.bat: opens Remotion Studio on a chosen episode.
🛑 STOP — I double-click and test both.
[ ] Update PROGRESS.md.
```

### Phase 8 — Pilot Episode
```
TASK: Phase 8 — Pilot episode
Topic: [your topic]
[ ] Write a 20–28 second script (payoff word in the first 0.7 s, line 1 done by ~2 s, punchline at the end).
🛑 STOP — I approve or edit the script.
[ ] Generate voices (show character count first).
🛑 STOP — I confirm the ElevenLabs cost.
[ ] Render the full episode.
🛑 STOP — I watch it and list fixes (one batch).
[ ] Apply fixes, re-render. Update PROGRESS.md.
```

### Phase 9 — Video Details & Posting Pack
```
TASK: Phase 9 — Posting pack for the pilot (EP001) + a reusable posting template
Read PROGRESS.md first (language, niche, branding and channel name override defaults here).
[ ] Research (free tools only; ask before anything that costs vidIQ credits):
    what titles, hashtags and descriptions similar "what if" / space Shorts use.
[ ] Write for EP001: 3 title options (≤60 chars, hook first), description (2–3 lines + fact
    sources), 3–5 hashtags, pinned comment, on-screen first frame / thumbnail frame (timestamp),
    best posting time for the target audience, YouTube settings (made for kids? altered content?
    category, language).
🛑 STOP — I pick the title and approve the pack.
[ ] Save it as episodes/<ep>/posting.md and add a POSTING-GUIDE.md template so I can fill it
    in myself for every new episode (with a checklist: upload, title, description, hashtags,
    pinned comment, settings).
[ ] Update PROGRESS.md. (I upload and post myself.)
```

### Phase 10 — Sound Effects & Music
```
TASK: Phase 10 — Sound effects + quiet music, automatic for every episode (EP002 onward; EP001 stays as published)
Read PROGRESS.md and REFERENCE-RULES.md §6 (Sound) first.
[ ] Propose: sound list (hit at frame 0, whoosh on camera moves/dissolves, fall/land, pop on
    reactions), where each one is triggered from the episode plan (word timings, camera moves,
    actions, background changes), music bed + ducking levels, and the sources (CC0 / CC BY only,
    title read, size). Ask before every download (file name, source, size).
🛑 STOP — I approve the list, sources and levels.
[ ] Download only the approved files to public/sfx/ and public/music/, add CREDITS.md.
[ ] Wire it into the episode code so script.json needs no new fields (optional per-line override only).
[ ] Render one short preview (EP002 first ~8 s + the fall/landing), measure levels.
🛑 STOP — I listen and approve (or list fixes, then C4).
[ ] Update SCRIPT-GUIDE.md / POSTING-GUIDE.md (CC BY credits in the description) and PROGRESS.md.
```

---

## C. Daily Work (after the system is built)

### C0. New episode — the steps (one session per step, in this order)
```
Step 1  Script            → C1 (or a single script), facts checked, script-draft.md     🛑 STOP
Step 2  New assets        → C3, only if the script needs a new background/prop/action  🛑 STOP
Step 3  script.json       → checker passes, voice dry run (character count)            🛑 STOP
Step 4  Voices + render   → npm run voice, render out/<ep>.mp4 (sound is automatic)    🛑 STOP
Step 5  Review            → C6 (contact sheets, score), fixes via C4                    🛑 STOP
Step 6  Posting pack      → C5 (POSTING-GUIDE.md template → episodes/<ep>/posting.md)   🛑 STOP
Then:   I upload with the POSTING-GUIDE.md checklist and fill in "After posting".
```
In PROGRESS.md, track episodes as "Step 1–6" (build work is "Phase 0–N"), so the two never mix.

### C1. Write scripts (batch)
```
TASK: Write [10] episode scripts in the script.json format from SCRIPT-GUIDE.md.
Theme: [e.g. Filipino trivia / funny sari-sari situations / Tagalog word meanings]
[ ] List the 10 titles + 1-line hook each. Each hook = payoff first, ≤ 8 words ("I'd be DEAD before my
    first birthday!"), the "if you were…" setup goes in line 2 (SCRIPT-GUIDE.md §6).
🛑 STOP — I pick which ones to keep.
[ ] Write the full scripts for the chosen ones into episodes/epXX/script.json, each with an on-screen
    "question" (2–6 words + 👇, text only, same as the pinned comment; SCRIPT-GUIDE.md §3/§6).
[ ] Show the total ElevenLabs characters needed.
🛑 STOP — I approve.
```

### C2. Make an episode (if I want Claude to run it)
```
TASK: Make episode [epXX].
[ ] Check the script and audio files exist; report anything missing.
🛑 STOP — if voices need generating, show character count and wait.
[ ] Render to out/epXX.mp4. Report render time and file size.
```
(Or skip Claude and just double-click `make-video.bat`.)

### C3. Add something new
```
TASK: Add a new [character / background / expression / gesture]: [describe it]
[ ] Build it using the existing parts system — do not change existing assets.
[ ] Render one still or short clip.
🛑 STOP — I review.
[ ] Apply fixes, update PROGRESS.md.
```

### C4. Fix problems (batch them!)
```
TASK: Fix these issues in one batch:
1. [issue]
2. [issue]
3. [issue]
[ ] Fix all, render one short preview showing the fixed parts.
🛑 STOP — I confirm.
[ ] Update PROGRESS.md.
```

### C5. Posting pack
```
TASK: Posting pack for [epXX]
[ ] Follow POSTING-GUIDE.md: 3 titles, description + sources, 3–5 hashtags, pinned comment.
[ ] Suggest the best thumbnail frame (timestamp).
🛑 STOP — I approve. (I upload and post myself.)
```

---

### C6. Review a render or study a reference video
```
TASK: Review [out/epXX.mp4 | reference/videos/<file>.mp4]
[ ] Run python scripts/sheet.py <video> 0.5 and read every sheet + motion.txt.
[ ] Measure against REFERENCE-RULES.md: hook end, words/s, cuts, % moving, captions, faces cut, pops/freezes.
[ ] First 2 s check: time of the payoff word (line-01.json, ÷ 1.15 voice speed), line 1 end time, Stix size on frame 0.
[ ] Score /10 (story, characters, world, camera, sound, overall) with the timestamp of each problem.
🛑 STOP — I pick what to fix (then use C4).
```
(For several reference videos at once: ask Claude to use a subagent per video that returns text rules only.)

## D. Usage-Saving Habits
- One phase or one batch per session; start a fresh session after.
- Always batch fixes (C4) instead of sending them one by one.
- Ask for **stills or short clips**, not full renders, while designing.
- Watch videos as **contact sheets** (24 frames ≈ the context cost of 1 frame).
- Render final videos yourself with `make-video.bat` — no Claude needed.
- Keep PROGRESS.md updated so Claude doesn't re-read the whole project.
