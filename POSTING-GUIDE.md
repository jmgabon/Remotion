# POSTING GUIDE — Dorky Facts (@DorkyFacts)

Use this for every new episode, without Claude. For each episode, copy the **template** (section 3) into `episodes/<ep>/posting.md`, fill it in, then follow the **checklist** (section 4).
Example of a finished one: `episodes/ep001-jupiter/posting.md`.

---

## 1. Rules for each field

**Title (max 60 characters, hook first)**
- Start with the shocking result, not the topic: "You'd Still Be in Diapers at 24 on Jupiter" beats "Facts about Jupiter".
- Use the same idea as the hook card, but don't just copy the card word for word.
- 1–2 emoji at the end are fine (🍼🪐). No ALL CAPS titles, no clickbait the video doesn't pay off.
- Write 3 options, read them out loud, pick the one you'd tap.

**Description (2–3 lines + sources + hashtags)**
- Line 1: the hook as a sentence + one joke about Stix/Bulb.
- Line 2: the 2–4 real facts with numbers.
- Line 3: always `A new dorky fact every day. Facts for curious dorks. (That's you.)`
- Then `Sources (...)`: one link per fact, from the `## Fact check` of `script-draft.md`. Prefer NASA / official sources.
- Then the sound credit line from `CREDITS.md` (CC BY sounds must be credited; safe to always include it).
- If the video re-performs a meme sound, also paste that creator's credit (CLAUDE.md "Credits that must never be skipped",
  e.g. `Credit: "Huss huss huss" meme by @larpniverse (TikTok)`) — on YouTube *and* in the TikTok / Facebook captions.
- Write a new description for each episode, in your own words. Never reuse one with just the topic swapped (that looks "mass-produced" to YouTube).

**Hashtags (3–5, at the end of the description)**
- Order: `#<Topic> #WhatIf #<Field>Facts #DorkyFacts`. The first 3 show above the title.
- Only tags that match the video. No #fyp / #viral spam.

**Pinned comment**
- A question viewers can answer in one line, ideally with their own number ("How old are YOU on Jupiter? Divide by 12").
- If the video has an on-screen `question` (script.json), the pinned comment **asks the same question** (same words first), then adds the how-to ("divide 100 by your age") and the joke. Viewers who read it on screen find it again under the video.
- End with a small Stix or Bulb joke. Post it from the channel right after publishing, then ⋮ → Pin.

**Thumbnail frame**
- Pick the funniest moment where the character's face and the key word are both on screen (shocked Stix + big subtitle word).
- How to find it: double-click `preview.bat`, pick the episode, scrub the timeline and note the time (s) / frame. Avoid frames during a camera move (blurry) or a background cut.
- First frame = the hook card. Check that it reads well by about 0.5 s.

**Posting time**
- Default: weekdays **5:00 PM ET** (= 6:00 AM Manila next day). Backup: Friday evening or weekend midday ET.
- Same time every day. After ~10 episodes: Studio → Analytics → Audience → "When your viewers are on YouTube" → move to the darkest hour.

**Settings (same every episode unless the content changes)**
| Setting | Value |
|---|---|
| Made for kids | No (general/teen+ comedy, needs comments) |
| Altered or synthetic content | No: animated and clearly unrealistic, AI voices are cartoon characters. Choose **Yes** if a video ever has a realistic AI voice or face of a real person. |
| Category | Education |
| Video language / caption language | English |
| Comments | On, hold potentially inappropriate for review |
| License | Standard YouTube License |

---

## 2. Before you post: quick check
- [ ] Every fact has a source link in the description (and numbers re-checked if they change, e.g. moon counts).
- [ ] Topic not done before (check the facts log / earlier `posting.md` files).
- [ ] Voices are from the paid ElevenLabs plan (never free-tier audio).
- [ ] Watched the final MP4 once with sound.
- [ ] CC BY sound credit line (from `CREDITS.md`) is in the description.

---

## 3. Template (copy into `episodes/<ep>/posting.md`)

````markdown
# EPxxx — Posting pack (date)

Video: `out/<ep>.mp4` (__ s)

## Title
```
<chosen title, max 60 chars>
```
Other options: "<option 2>" · "<option 3>"

## Description
```
<Line 1: hook as a sentence + Stix/Bulb joke>
<Line 2: the real facts with numbers>
A new dorky fact every day. Facts for curious dorks. (That's you.)

Sources:
• <fact>: <link>
• <fact>: <link>

Sound: "Slide Whistle, Descending, B (H4n).wav" by InspectorJ (freesound.org/s/410803), CC BY 4.0

#<Topic> #WhatIf #<Field>Facts #DorkyFacts
```

## Pinned comment
```
<the on-screen question, same words> <how to answer, if needed> <small joke>
```

## Thumbnail / first frame
- Thumbnail: __ s (frame __): <what's on screen>
- First frame: hook card "<hook>"

## When to post
<day> 5:00 PM ET

## Settings
Made for kids: No · Altered content: No · Category: Education · Language: English · Comments: On · License: Standard

## After posting
- Posted on: ____ at ____ · URL: ____
- 24 h views: ____ · 7 d views: ____ · Avg % viewed: ____ · Subs gained: ____
````

---

## 4. Upload checklist (YouTube Studio or the YouTube app)
1. [ ] Upload `out/<ep>.mp4` (Studio → Create → Upload videos, or app → + → upload a Short).
2. [ ] **Title**: paste from posting.md.
3. [ ] **Description**: paste the whole block (sources + hashtags included).
4. [ ] **Thumbnail**: choose the frame at the timestamp from posting.md.
5. [ ] **Audience**: "No, it's not made for kids".
6. [ ] **Show more → Altered content**: No (see the rule above).
7. [ ] **Category**: Education · **Video language**: English · **Caption language**: English.
8. [ ] **Comments**: On, hold potentially inappropriate · **License**: Standard.
9. [ ] **Visibility**: Schedule for the posting time (or Public at that time).
10. [ ] Once live: post the **pinned comment** from the channel → ⋮ → Pin.
11. [ ] Reply to the first comments in the first hour, from the channel account, in character: start with `🤓 Stix:` or `💡 Bulb:` (Stix = excited/suffering, Bulb = smug "well, actually"). Never make extra accounts to comment (YouTube counts that as fake engagement).
12. [ ] Fill in "After posting" in posting.md (URL now, views after 24 h and 7 days).
