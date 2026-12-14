import { EMOTIONS, Emotion } from "../animations/emotions";
import { GESTURES, Gesture } from "../animations/gestures";
import { EXTRA_CUES, ExtraCue, EXTRAS, ExtrasName, TREE_CUES, TreeCue } from "../backgrounds/extras/SceneExtras";
import { SHOP_CUES, ShopCue } from "../backgrounds/shop/ShopApp";
import { PHONE_CUES, PhoneCue } from "../backgrounds/phonefeed/PhoneFeed";
import { KEYS_CUES, KeysCueName } from "../backgrounds/extras/KeysOverlay";
import { SCHOOL_CUES, SchoolCue } from "../backgrounds/school/Classroom";
import { COURT_CUES, CourtCue } from "../backgrounds/court/Court";

// The episode script format: episodes/<ep>/script.json (see SCRIPT-GUIDE.md).
// scripts/voice.mjs only reads lines[].character + lines[].text; everything else is for the video.

export const BACKGROUNDS = [
  "space",
  "space-neptune",
  "jupiter-day",
  "jupiter-night",
  "neptune-day",
  "neptune-night",
  "earth-day",
  "earth-night",
  "earth-snow-day",
  "earth-snow-night",
  "shop-app",
  "phone-feed",
  "school",
  "court-night",
] as const;
export type BackgroundName = (typeof BACKGROUNDS)[number];

/** backgrounds that draw Jupiter / deep space: the key monsters can only close in there */
export const SPACE_BACKGROUNDS: readonly string[] = ["space", "jupiter-day", "jupiter-night"];

/** every line cue: background-extras moments (need top-level "extras") + shop-app screen + school board
 *  + phone-feed screen + key monsters + the night court */
export const CUES = [...EXTRA_CUES, ...SHOP_CUES, ...TREE_CUES, ...SCHOOL_CUES, ...PHONE_CUES, ...KEYS_CUES, ...COURT_CUES] as const;
export type CueName = ExtraCue | ShopCue | TreeCue | SchoolCue | PhoneCue | KeysCueName | CourtCue;

export const WEARS = ["diaper", "santa-hat", "helmet", "none"] as const;
/** wear that covers Stix's body: captions move up into the sky so they don't hide it (a hat doesn't) */
export const BODY_WEARS: readonly string[] = ["diaper"];
export type WearName = (typeof WEARS)[number];

export const ACTIONS = ["fall", "land", "none"] as const;
export type ActionName = (typeof ACTIONS)[number];

export const CAMERAS = ["wide", "zoom", "close", "punch"] as const;
export type CameraMove = (typeof CAMERAS)[number];

/** optional per-line sound override: "none" mutes the automatic sounds of that line, a name adds one on its key word */
export const SFX_NAMES = ["none", "hit", "pop", "whoosh", "fall", "land"] as const;
export type SfxName = (typeof SFX_NAMES)[number];

export const STIX_SPOTS = ["left", "center", "right"] as const;
export const BULB_SPOTS = ["left", "right", "top"] as const;
export type StixSpot = (typeof STIX_SPOTS)[number];
export type BulbSpot = (typeof BULB_SPOTS)[number];

/** Who speaks: an on-screen character or the off-screen narrator. */
export const SPEAKERS = ["stix", "bulb", "narrator"] as const;

export type ScriptLine = {
  character: string;
  text: string;
  /** the speaker's face from this line on (narrator lines → Stix) */
  emotion?: Emotion;
  /** the speaker's gesture while the line plays (Stix only) */
  gesture?: Gesture;
  /** the other on-screen character's face from this line on */
  react?: Emotion;
  /** camera framing from this line on ("punch" = one punch zoom, framing unchanged) */
  camera?: CameraMove;
  /** switch the scene's background from this line on */
  background?: BackgroundName;
  /** seconds of silence after this line (default 0.3) */
  pauseAfter?: number;
  /** Stix's whole-body action: "fall" (drops through the floor on the line's last word and keeps
   *  falling), "land" (falls in from the sky and lands just before the line), "none" (stand) */
  action?: ActionName;
  /** what Stix wears from this line on ("none" takes it off) */
  wear?: WearName;
  /** optional sound override (sounds are automatic): "none" = no automatic sounds on this line,
   *  "hit" / "pop" / "whoosh" / "fall" / "land" = add that sound on the line's key word */
  sfx?: SfxName;
  /** a background moment during this line: "sleigh" = the sleigh dives past Bulb (needs top-level "extras");
   *  "stock" / "rush" / "return" / "cookies" = the shop-app phone screen acts it out (needs the "shop-app" background);
   *  "broken" = the Christmas tree's lights pop out and its star falls off on the key word (needs an "earth-snow-…" background);
   *  "ban" / "kid" / "tall" / "news" / "grave" / "cross" = the school chalkboard draws it on the key word
   *  (needs the "school" background);
   *  "reveal" / "clips" / "survivor" / "juno" / "years" = the phone-feed screen acts it out (needs "phone-feed");
   *  "party" / "credit" / "remix" / "flash" = the court-night scene acts it out on the key word
   *  (needs the "court-night" background);
   *  "keys" = the key monsters close in on Stix's head (needs a space background; the first "keys" of the
   *  episode is the swarm, later ones a single peeking key) */
  cue?: CueName;
};

export type EpisodeScript = {
  title: string;
  /** big text on the hook card in the first 2 s (default: title) */
  hook?: string;
  /** background at the start */
  background: BackgroundName;
  /** who is on screen and where (default: stix left, bulb right) */
  cast?: { stix?: StixSpot; bulb?: BulbSpot };
  /** last words on the ending card (default "FOLLOW FOR MORE!") */
  ending?: string;
  /** "none" = no ending card: the video stops right after the last line (for loop endings) */
  endCard?: "show" | "none";
  /** background extras: little side stories behind the cast (Earth scenes only for now) */
  extras?: ExtrasName;
  /** the fake VHS "tape" look over the whole episode (red REC ●, date stamp, running timecode, scanlines):
   *  it hides while the background is "phone-feed" (it shrinks into the phone screen there) and comes back
   *  with the next background switch, so the loop reopens in the tape (see EP006) */
  tape?: boolean;
  /** on-screen comment question, text only (no voice, no characters spent): pops in at the top during
   *  the last line (last ~3 s) and stays to the end, so the loop ending is kept. 2–6 words, e.g. "What's YOUR % now? 👇" */
  question?: string;
  lines: ScriptLine[];
};

/** words in the on-screen question, emoji and lone symbols ("%", "👇") not counted */
export const questionWords = (q: string) => q.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const has = (list: readonly string[], v: unknown) => list.indexOf(v as string) >= 0;
const oneOf = (list: readonly string[]) => list.map((v) => `"${v}"`).join(", ");

/**
 * Check a script and fill in defaults. Throws one readable message listing every problem,
 * so a typo in script.json shows up in Studio / the render log instead of a silent glitch.
 */
export const checkScript = (raw: unknown): Required<Pick<EpisodeScript, "cast">> & EpisodeScript => {
  const errors: string[] = [];
  const s = (raw ?? {}) as Partial<EpisodeScript>;
  const check = (ok: boolean, msg: string) => {
    if (!ok) errors.push(msg);
  };

  check(typeof s.title === "string" && s.title.trim() !== "", `"title" is missing`);
  check(has(BACKGROUNDS, s.background as BackgroundName), `"background" must be one of ${oneOf(BACKGROUNDS)}`);
  const cast = s.cast ?? { stix: "left", bulb: "right" };
  if (cast.stix !== undefined) check(has(STIX_SPOTS, cast.stix), `cast.stix must be one of ${oneOf(STIX_SPOTS)}`);
  if (cast.bulb !== undefined) check(has(BULB_SPOTS, cast.bulb), `cast.bulb must be one of ${oneOf(BULB_SPOTS)}`);
  if (s.endCard !== undefined) check(s.endCard === "show" || s.endCard === "none", `"endCard" must be "show" or "none"`);
  if (s.extras !== undefined) check(has(EXTRAS, s.extras), `"extras" must be one of ${oneOf(EXTRAS)}`);
  if (s.tape !== undefined) check(typeof s.tape === "boolean", `"tape" must be true or false`);
  if (s.question !== undefined) {
    check(typeof s.question === "string" && s.question.trim() !== "", `"question" must be a short text (or leave it out)`);
    const words = questionWords(String(s.question ?? ""));
    if (typeof s.question === "string" && words > 0 && (words < 2 || words > 6)) {
      console.warn(`script.json: "question" has ${words} words; keep it to 2–6 so it reads in ~1 s and can be answered in one line`);
    }
    if (cast.bulb === "top") console.warn(`script.json: "question" sits at the top of the screen, where Bulb stands with cast.bulb "top"`);
  }
  check(Array.isArray(s.lines) && s.lines.length > 0, `"lines" is empty`);

  (s.lines ?? []).forEach((l, i) => {
    const at = `line ${i + 1}`;
    const who = String(l.character ?? "").toLowerCase();
    check(has(SPEAKERS, who as (typeof SPEAKERS)[number]), `${at}: "character" must be one of ${oneOf(SPEAKERS)}`);
    if (who === "stix" || who === "bulb") check(cast[who] !== undefined, `${at}: ${who} speaks but is not in "cast"`);
    check(typeof l.text === "string" && l.text.trim() !== "", `${at}: "text" is empty`);
    if (l.emotion !== undefined) check(has(EMOTIONS, l.emotion), `${at}: emotion must be one of ${oneOf(EMOTIONS)}`);
    if (l.react !== undefined) check(has(EMOTIONS, l.react), `${at}: react must be one of ${oneOf(EMOTIONS)}`);
    if (l.gesture !== undefined) {
      check(has(GESTURES, l.gesture), `${at}: gesture must be one of ${oneOf(GESTURES)}`);
      check(who !== "bulb", `${at}: Bulb has no gestures (only Stix does)`);
    }
    if (l.camera !== undefined) check(has(CAMERAS, l.camera), `${at}: camera must be one of ${oneOf(CAMERAS)}`);
    if (l.background !== undefined) {
      check(has(BACKGROUNDS, l.background), `${at}: background must be one of ${oneOf(BACKGROUNDS)}`);
    }
    if (l.action !== undefined) check(has(ACTIONS, l.action), `${at}: action must be one of ${oneOf(ACTIONS)}`);
    if (l.action !== undefined) check(cast.stix !== undefined, `${at}: "action" is for Stix, but Stix is not in "cast"`);
    if (l.wear !== undefined) check(has(WEARS, l.wear), `${at}: wear must be one of ${oneOf(WEARS)}`);
    if (l.wear !== undefined) check(cast.stix !== undefined, `${at}: "wear" is for Stix, but Stix is not in "cast"`);
    if (l.sfx !== undefined) check(has(SFX_NAMES, l.sfx), `${at}: sfx must be one of ${oneOf(SFX_NAMES)}`);
    if (l.cue !== undefined) {
      check(has(CUES, l.cue), `${at}: cue must be one of ${oneOf(CUES)}`);
      if (has(EXTRA_CUES, l.cue)) check(s.extras !== undefined && s.extras !== "none", `${at}: cue "${l.cue}" needs top-level "extras"`);
      if (has(SHOP_CUES, l.cue)) {
        const usesShop = s.background === "shop-app" || (s.lines ?? []).some((x) => x.background === "shop-app");
        check(usesShop, `${at}: cue "${l.cue}" needs the "shop-app" background`);
      }
      if (has(TREE_CUES, l.cue)) {
        const usesSnow = String(s.background).startsWith("earth-snow") || (s.lines ?? []).some((x) => String(x.background ?? "").startsWith("earth-snow"));
        check(usesSnow, `${at}: cue "${l.cue}" needs an "earth-snow-day" / "earth-snow-night" background (the tree is there)`);
      }
      if (has(SCHOOL_CUES, l.cue)) {
        const usesSchool = s.background === "school" || (s.lines ?? []).some((x) => x.background === "school");
        check(usesSchool, `${at}: cue "${l.cue}" needs the "school" background (the chalkboard is there)`);
      }
      if (has(PHONE_CUES, l.cue)) {
        const usesFeed = s.background === "phone-feed" || (s.lines ?? []).some((x) => x.background === "phone-feed");
        check(usesFeed, `${at}: cue "${l.cue}" needs the "phone-feed" background (the phone screen is there)`);
      }
      if (has(COURT_CUES, l.cue)) {
        const usesCourt = s.background === "court-night" || (s.lines ?? []).some((x) => x.background === "court-night");
        check(usesCourt, `${at}: cue "${l.cue}" needs the "court-night" background (the party house and hoop are there)`);
      }
      if (has(KEYS_CUES, l.cue)) {
        // the keys close in on Stix's helmet, so the scene has to be Jupiter / space at that moment
        let bgHere = String(s.background ?? "");
        for (let j = 0; j <= i; j++) if ((s.lines ?? [])[j]?.background) bgHere = String((s.lines ?? [])[j].background);
        check(SPACE_BACKGROUNDS.indexOf(bgHere) >= 0, `${at}: cue "${l.cue}" needs a space background (${oneOf(SPACE_BACKGROUNDS)})`);
      }
    }
    if (l.pauseAfter !== undefined) {
      check(typeof l.pauseAfter === "number" && l.pauseAfter >= 0 && l.pauseAfter <= 5, `${at}: pauseAfter must be 0–5 (seconds)`);
    }
  });

  if (errors.length) throw new Error(`script.json has problems:\n- ${errors.join("\n- ")}`);
  return { ...(s as EpisodeScript), cast };
};
