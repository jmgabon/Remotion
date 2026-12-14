# CREDITS — sounds and music (Phase 10, 2026-12-09)

Every file is a Freesound HQ preview (128 kbps MP3, same license as the original). Only CC0 and CC BY are allowed.
**CC BY = must be credited in every video description that uses it** (line ready to paste below).
Levels and triggers: `src/episodes/sound.tsx` + `makePlan` in `src/episodes/Episode.tsx`.

| File | Title (as published) | Author | Source | License | Used for |
|---|---|---|---|---|---|
| `public/sfx/fall-whistle.mp3` | Slide Whistle, Descending, B (H4n).wav | InspectorJ | https://freesound.org/s/410803/ | **CC BY 4.0** | `fall` drop |
| `public/sfx/land-thud.mp3` | thud bassy slam.aiff | kyles | https://freesound.org/s/51817/ | CC0 | hit on frame 0, `land` touchdown |
| `public/sfx/whoosh-a.mp3` | Swipe Whoosh | qubodup | https://freesound.org/s/60007/ | CC0 | quick camera moves, background changes |
| `public/sfx/whoosh-b.mp3` | Swosh swoosh whoosh air sound, free, high quality | qubodup | https://freesound.org/s/60026/ | CC0 | (alternates with whoosh-a) |
| `public/sfx/wind.mp3` | Wind Gust | crashoverride6 | https://freesound.org/s/146932/ | CC0 | under the fall on Neptune |
| `public/sfx/hit-pop.mp3` | Pop 2 | greenvwbeetle | https://freesound.org/s/244654/ | CC0 | optional `"sfx": "pop"` |
| `public/music/numskull.mp3` | Numskull | Beetlemuse | https://freesound.org/s/650939/ | CC0 | music bed, every episode |
| `public/music/ukulele-loop.mp3` | short ukulele loop by rea.mp3 | reasanka | https://freesound.org/s/383023/ | CC0 | not used (first music bed, kept) |

## Line for the description (every episode with a `fall` line, i.e. the whistle plays)
```
Sound: "Slide Whistle, Descending, B (H4n).wav" by InspectorJ (freesound.org/s/410803), CC BY 4.0
```
Safe default: paste it in every description (it costs nothing). CC0 files need no credit.

**EP006 (2026-12-13): no new files.** The optional CC0 "keys jingle" was dropped — the `keys` cue reuses the
automatic sounds plus the existing `hit` (`sfx: "hit"` on line 1). Nothing to credit, no description line needed.

## Adding a new sound or track
Read its title + license page first, CC0 / CC BY only (no NC, no ND, no "Pixabay license"), add a row here,
and if it is CC BY add it to the description line above.
