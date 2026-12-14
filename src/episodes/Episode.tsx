import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Html5Audio, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Beat, BulbActor, StixActor } from "../animations/Actors";
import { ACTION_TIMING, ActionBeat, actionAt, FALL_Y } from "../animations/actions";
import { FallBack, FallFront, LandingPuffs } from "../backgrounds/fall/FallScene";
import { CamKey, Camera } from "../animations/Camera";
import { ExtrasCues, ExtrasCuesContext } from "../backgrounds/extras/SceneExtras";
import { SHOP_CUES, ShopCue } from "../backgrounds/shop/ShopApp";
import { SCHOOL_CUES, SchoolCue } from "../backgrounds/school/Classroom";
import { KEYS_CUES, KeysOverlay } from "../backgrounds/extras/KeysOverlay";
import { PHONE_CUES, PhoneCue } from "../backgrounds/phonefeed/PhoneFeed";
import { COURT_CUES, CourtCue } from "../backgrounds/court/Court";
import { TapeOverlay } from "./TapeOverlay";
import { Subtitles } from "../subtitles/Subtitles";
import { buildTimeline, loadEpisode, TimedLine } from "../voice/episodeAudio";
import { EndCard, HookCard, QuestionCard } from "./Cards";
import { BackgroundLayer, BULB_AT, SCENES, STIX_X } from "./Scenes";
import { BackgroundName, BODY_WEARS, checkScript, EpisodeScript } from "./script";
import { Cue, EpisodeSound, MASTER, settleCues, Span } from "./sound";

// The episode template: any episodes/<ep>/script.json + its voices → a full Short.
// Data comes from public/episodes/<ep>/ (copied there by `npm run voice`).

export const FPS = 30;
const HOOK_FRAMES = 51; // hook card on screen (1.7 s: gets out of the way of the action sooner)
const END_FRAMES = Math.round(2.5 * FPS); // ending card
const LEAD_IN = 0; // first line starts on frame 0 (EP001 data: a silent 0.4 s opening lost viewers)
const NO_CARD_TAIL = 10; // frames after the last line when there is no ending card (tight loop)
const hasEndCard = (s: EpisodeScript) => s.endCard !== "none";
const DEFAULT_PAUSE = 0.3; // seconds after each line
export const VOICE_SPEED = 1.15; // voices play 15 % faster (EP001 data: viewers left mid-video; target 3.3–3.8 words/s)
const HOOK_SHOT = { zoom: 1.6, faceY: 860 }; // frame 0 = close-up on the first speaker's face (below the hook card)
const REVEAL_FRAMES = 14; // ...then pull back to wide on the first "?" / "!" word (or at 1 s)
const STIX_HEAD = 684; // Stix's head centre above his feet (scale 1)
const SUBTITLE_Y_WEARING = 560; // subtitles move up into the sky while Stix wears something (they'd cover his hips)
// Camera grammar (REFERENCE-RULES.md §3): the camera never sits still, moves land on the key word.
const CREEP_PER_SEC = 0.03; // slow push-in between moves: +3 % zoom per second
const CREEP_MAX = 0.12; // ...up to +12 % over the shot it settled on
const PUSH_FRAMES = 22; // a push-in lasts ~0.75 s and arrives on the key word
const SWING_FRAMES = 10; // quick pull-back when a zoom line's speaker is out of shot
const DISSOLVE = 5; // frames of cross-dissolve when the background changes
const TAPE_FRAMES = 10; // frames for the tape overlay to shrink into the phone screen / grow back
// Framing: faces stay clear of the captions, and the other character is either fully in shot or fully out.
const STIX_HEAD_R = 150; // Stix's head radius (scale 1)
const STIX_REACH = 250; // Stix's half-width incl. flailing arms
const BULB_HALF = { w: 110, h: 140 }; // Bulb's half size incl. rays
const CAPTION_BAND = { normal: [1170, 1370], wearing: [460, 660] } as const; // screen y the captions cover
const GAP = 40; // px between a face and the caption band

/** The word a push-in should land on: a number, then a SHOUTED word, then the line's last word. */
const keyWordStart = (t: TimedLine) => {
  const w = t.words;
  if (!w.length) return t.from;
  const pick = w.find((x) => /\d/.test(x.word)) ?? w.find((x) => /^[A-Z]{2,}/.test(x.word.replace(/[^A-Za-z]/g, ""))) ?? w[w.length - 1];
  return Math.round(pick.start * FPS);
};

const QUESTION_MAX = Math.round(3 * FPS); // on-screen question: the last line, but at most the last 3 s
const QUESTION_MIN = HOOK_FRAMES; // ...and never while the hook card is up

/** First frame of the on-screen question: the last line's start, held to the last ~3 s before `end`. */
const questionFrom = (timeline: TimedLine[], end: number) => {
  const last = timeline[timeline.length - 1];
  return Math.max(QUESTION_MIN, last.from, end - QUESTION_MAX);
};

export type EpisodeProps = {
  /** folder name in episodes/, e.g. "ep001-jupiter" */
  episode: string;
  // filled in by calculateMetadata:
  script: EpisodeScript | null;
  timeline: TimedLine[];
};

export const calculateEpisodeMetadata: CalculateMetadataFunction<EpisodeProps> = async ({ props }) => {
  const { script: raw, lines } = await loadEpisode<EpisodeScript>(props.episode);
  const script = checkScript(raw);
  const { timeline, durationInFrames } = buildTimeline(props.episode, lines, FPS, {
    leadIn: LEAD_IN,
    tail: hasEndCard(script) ? END_FRAMES : NO_CARD_TAIL,
    pauseAfter: script.lines.map((l) => Math.round((l.pauseAfter ?? DEFAULT_PAUSE) * FPS)),
    speed: VOICE_SPEED,
  });
  return {
    durationInFrames: Math.max(durationInFrames, HOOK_FRAMES + (hasEndCard(script) ? END_FRAMES : 0)),
    fps: FPS,
    props: { ...props, script, timeline },
  };
};

type Plan = {
  backgrounds: { at: number; name: BackgroundName }[];
  stix: Beat[];
  bulb: Beat[];
  keys: CamKey[];
  punches: number[];
  endFrom: number;
  actions: ActionBeat[];
  touchdowns: number[];
  cues: Cue[]; // sound effects (Phase 10), placed from the same events as the picture
  wind: Span[];
};

/** Turn the script's per-line directions into actor beats, camera keys and scene changes. */
const makePlan = (script: EpisodeScript, timeline: TimedLine[], total: number): Plan => {
  const cast = script.cast ?? {};
  const card = hasEndCard(script);
  const endFrom = card ? total - END_FRAMES : total;
  const plan: Plan = {
    backgrounds: [{ at: 0, name: script.background }],
    stix: [],
    bulb: [],
    keys: [],
    punches: [],
    endFrom,
    actions: [],
    touchdowns: [],
    cues: [{ at: 0, sound: "hit", line: 0, forced: true }], // hit on frame 0: stop the first-second swipe
    wind: [],
  };
  let lineNo = 0;
  let windFrom: number | null = null;
  let falling = false;
  // `face` = scene y of the face in shot: the creep zooms around it so it never rises into the captions
  type Shot = { zoom: number; x: number; y: number; face?: number };
  const WIDE: Shot = { zoom: 1, x: 540, y: 960 };
  let cam = WIDE;
  let settledAt = 0; // when the camera arrived on `cam` (creep runs from here)
  let bg = script.background;
  plan.keys.push({ at: 0, ...cam });

  let wearing = false; // captions sit in the sky while Stix wears something

  // the part of the scene a shot shows (same clamping as <Camera>)
  const view = (s: Shot) => {
    const hw = 540 / s.zoom;
    const hh = 960 / s.zoom;
    const cx = Math.min(1080 - hw, Math.max(hw, s.x));
    const cy = Math.min(1920 - hh, Math.max(hh, s.y));
    return { l: cx - hw, r: cx + hw, t: cy - hh, b: cy + hh };
  };
  // put the face at a screen height that keeps it (and +CREEP_MAX growth) clear of the captions
  const placeFace = (zoom: number, x: number, face: number, halfH: number): Shot => {
    const r = halfH * zoom * (1 + CREEP_MAX);
    const [top, bottom] = wearing ? CAPTION_BAND.wearing : CAPTION_BAND.normal;
    const screen = wearing ? Math.max(bottom + GAP + r, 900) : Math.min(top - GAP - r, 800);
    return { zoom, x, y: face - (screen - 960) / zoom, face };
  };
  // push in further (or, failing that, pull back) until the box is fully in or fully out of shot
  const fit = (shot: Shot, box: { l: number; r: number; t: number; b: number } | null, halfH: number): Shot => {
    if (!box) return shot;
    const ok = (s: Shot) => {
      const v = view(s);
      const out = box.r <= v.l || box.l >= v.r || box.b <= v.t || box.t >= v.b;
      const inside = box.l >= v.l && box.r <= v.r && box.t >= v.t && box.b <= v.b;
      return out || inside;
    };
    const at = (z: number) => placeFace(z, shot.x, shot.face ?? shot.y, halfH);
    for (let z = shot.zoom; z <= 2.4; z += 0.05) if (ok(at(z))) return at(z);
    for (let z = shot.zoom; z >= 1; z -= 0.05) if (ok(at(z))) return at(z);
    return shot;
  };

  // where the camera looks for a speaker ("narrator" lines count as Stix's)
  const focus = (who: string, close: boolean): Shot => {
    const ground = falling ? FALL_Y : SCENES[bg].ground;
    const stixBox = cast.stix
      ? { l: STIX_X[cast.stix] - STIX_REACH, r: STIX_X[cast.stix] + STIX_REACH, t: ground - STIX_HEAD - STIX_HEAD_R - 60, b: ground }
      : null;
    const bulbBox = cast.bulb
      ? { l: BULB_AT[cast.bulb].x - BULB_HALF.w, r: BULB_AT[cast.bulb].x + BULB_HALF.w, t: BULB_AT[cast.bulb].y - BULB_HALF.h, b: BULB_AT[cast.bulb].y + BULB_HALF.h }
      : null;
    if (who === "bulb" && cast.bulb) {
      const b = BULB_AT[cast.bulb];
      return fit(placeFace(close ? 1.7 : 1.35, b.x, b.y, BULB_HALF.h), stixBox, BULB_HALF.h);
    }
    if (cast.stix) {
      const x = STIX_X[cast.stix];
      return fit(placeFace(close ? 1.8 : 1.3, x, ground - STIX_HEAD, STIX_HEAD_R), bulbBox, STIX_HEAD_R);
    }
    return WIDE;
  };
  // is the speaker's face well inside this shot?
  const faceInShot = (who: string, s: Shot) => {
    const ground = falling ? FALL_Y : SCENES[bg].ground;
    const f =
      who === "bulb" && cast.bulb
        ? { x: BULB_AT[cast.bulb].x, y: BULB_AT[cast.bulb].y }
        : cast.stix
          ? { x: STIX_X[cast.stix], y: ground - STIX_HEAD }
          : null;
    if (!f) return true;
    const v = view(s);
    const m = 120;
    return f.x >= v.l + m && f.x <= v.r - m && f.y >= v.t + m && f.y <= v.b - m;
  };
  // where the creep has taken the camera by frame `at`
  const crept = (at: number) => {
    const g = 1 + Math.min(CREEP_MAX, (CREEP_PER_SEC * Math.max(0, at - settledAt)) / FPS);
    const y = cam.face === undefined ? cam.y : cam.face - (cam.face - cam.y) / g;
    return { zoom: cam.zoom * g, x: cam.x, y };
  };
  const moveTo = (at: number, ease: number, target: Shot, whoosh = true) => {
    at = Math.max(at, settledAt);
    plan.keys.push({ at, ...crept(at), linear: true }, { at: at + ease, zoom: target.zoom, x: target.x, y: target.y });
    if (whoosh && ease >= 8) plan.cues.push({ at, sound: "whoosh", line: lineNo });
    cam = target;
    settledAt = at + ease;
  };

  // the opening: start on a close-up of the first speaker (a big face stops the thumb), pull back to
  // wide on the first word ending in ? ! … or . (the reveal), at the latest after 1 s.
  // Line 1 "camera": "close" = no pull-back: the close-up holds (slow creep) through the payoff word, and
  // line 1's own close move is skipped (EP003/EP004 v1: close → wide on the payoff word → close again).
  let holdOpen = false;
  if (timeline.length && script.lines.length) {
    const t0 = timeline[0];
    const who0 = script.lines[0].character.toLowerCase();
    let open: Shot | null = null;
    if (who0 !== "bulb" && cast.stix) {
      const face = SCENES[bg].ground - STIX_HEAD;
      const bulbBox = cast.bulb
        ? { l: BULB_AT[cast.bulb].x - BULB_HALF.w, r: BULB_AT[cast.bulb].x + BULB_HALF.w, t: BULB_AT[cast.bulb].y - BULB_HALF.h, b: BULB_AT[cast.bulb].y + BULB_HALF.h }
        : null;
      for (let z = HOOK_SHOT.zoom; z <= 2.4 && !open; z += 0.05) {
        const s: Shot = { zoom: z, x: STIX_X[cast.stix], y: face - (HOOK_SHOT.faceY - 960) / z, face };
        const v = view(s);
        const clear = !bulbBox || bulbBox.r <= v.l || bulbBox.l >= v.r || bulbBox.b <= v.t || bulbBox.t >= v.b;
        if (clear) open = s;
      }
    } else if (cast.bulb) open = focus("bulb", true);
    if (open) {
      cam = open;
      plan.keys[0] = { at: 0, zoom: open.zoom, x: open.x, y: open.y };
      holdOpen = script.lines[0].camera === "close";
      if (!holdOpen) {
        const reveal = t0.words.find((w) => /[?!….]$/.test(w.word));
        const at = reveal && reveal.start * FPS <= 45 ? Math.round(reveal.start * FPS) : 30;
        moveTo(Math.max(6, at), REVEAL_FRAMES, WIDE);
      }
    }
  }

  script.lines.forEach((line, i) => {
    lineNo = i;
    const t = timeline[i];
    const who = line.character.toLowerCase();
    const actor = who === "bulb" ? "bulb" : "stix";
    const lineEnd = t.from + t.durationInFrames;
    const nextFrom = timeline[i + 1]?.from ?? total;
    // when the face / gesture / background of this line kick in (a landing moves them to touchdown)
    let faceAt = t.from;
    let gestureUntil = lineEnd;
    let bgAt = t.from;
    const A = ACTION_TIMING;
    if (line.action === "fall") {
      // knees buckle during the line, drop through the floor on its last word, then free fall
      const last = t.words[t.words.length - 1];
      const dropAt = Math.max(t.from + 6, Math.round((last ? last.start : t.from / FPS) * FPS));
      plan.actions.push({ at: t.from, action: "strain" }, { at: dropAt, action: "drop" }, { at: dropAt + A.drop, action: "fall" });
      plan.stix.push({ at: dropAt, emotion: "panicked" });
      plan.punches.push(dropAt);
      plan.cues.push({ at: dropAt, sound: "fall", line: i });
      windFrom = dropAt;
      falling = true;
    } else if (line.action === "land") {
      // falls through the new sky, then lands right as the line starts
      const prevEnd = i > 0 ? timeline[i - 1].from + timeline[i - 1].durationInFrames : 0;
      const landStart = Math.max(prevEnd + 2, t.from - (A.landSky + A.landDrop));
      const touchdown = landStart + A.landSky + A.landDrop;
      plan.actions.push({ at: landStart, action: "fall" }, { at: landStart + A.landSky, action: "land" });
      plan.stix.push({ at: landStart, emotion: "panicked" });
      plan.punches.push(touchdown);
      plan.touchdowns.push(touchdown);
      plan.cues.push({ at: touchdown, sound: "land", line: i });
      if (windFrom !== null) plan.wind.push({ from: windFrom, to: landStart + A.landSky });
      windFrom = null;
      moveTo(landStart, 6, WIDE); // the fall + landing must be in frame
      bgAt = landStart;
      faceAt = touchdown;
      gestureUntil = Math.max(lineEnd, nextFrom - 4);
      falling = false;
    } else if (line.action === "none") {
      plan.actions.push({ at: t.from, action: "stand" });
      falling = false;
    }
    if (line.background) {
      bg = line.background;
      plan.backgrounds.push({ at: bgAt, name: bg });
      plan.cues.push({ at: bgAt, sound: "whoosh", line: i }); // dissolve (merged with a camera move nearby)
    }
    if (line.action === "fall" && !bg.startsWith("neptune")) windFrom = null; // wind only on Neptune
    if (line.cue === "broken") plan.cues.push({ at: keyWordStart(t), sound: "pop", line: i }); // tree lights pop out
    if (line.wear) {
      plan.stix.push({ at: t.from, wear: line.wear });
      wearing = BODY_WEARS.indexOf(line.wear) >= 0;
    }
    if (line.emotion) plan[actor].push({ at: actor === "stix" ? faceAt : t.from, emotion: line.emotion });
    if (line.gesture) plan.stix.push({ at: faceAt, gesture: line.gesture, until: gestureUntil });
    if (line.react) {
      const other = actor === "stix" ? "bulb" : "stix";
      plan[other].push({ at: t.from + 4, emotion: line.react });
    }
    switch (line.camera) {
      case "wide":
        moveTo(t.from, 14, WIDE); // pull-back reveal
        break;
      case "zoom": {
        // push in on the speaker, arriving on the key word
        // speaker out of shot (camera still on the other one)? swing back to wide at the line start first,
        // so nobody talks off screen while the push waits for the key word
        if (!faceInShot(who, crept(t.from))) moveTo(t.from, SWING_FRAMES, WIDE);
        const land = Math.max(settledAt + 8, keyWordStart(t) + 2);
        const start = Math.max(settledAt, land - PUSH_FRAMES);
        moveTo(start, land - start, focus(who, false), false); // slow push-in: no whoosh
        break;
      }
      case "close":
        if (i === 0 && holdOpen) break; // already on the hook close-up
        moveTo(t.from, Math.min(8, t.durationInFrames), focus(who, true));
        break;
      case "punch":
        plan.punches.push(t.from + 2);
        plan.cues.push({ at: t.from, sound: "hit", line: i });
        break;
    }
  });

  // per-line sound override: "none" mutes the line's automatic sounds, a name adds one on the key word
  script.lines.forEach((line, i) => {
    if (line.sfx === "none") plan.cues = plan.cues.filter((c) => c.line !== i || c.forced);
    else if (line.sfx) plan.cues.push({ at: keyWordStart(timeline[i]), sound: line.sfx, line: i });
  });
  if (windFrom !== null) plan.wind.push({ from: windFrom, to: total });
  plan.cues = settleCues(plan.cues.filter((c) => c.at < total));

  // ending: back to wide, everyone happy, Stix gives a thumbs up (skipped without an ending card)
  if (!card) {
    plan.keys.push({ at: total, ...crept(total), linear: true }); // keep creeping to the last frame
    return plan;
  }
  moveTo(endFrom, 12, WIDE);
  plan.keys.push({ at: total, ...crept(total), linear: true });
  plan.stix.push({ at: endFrom, emotion: "happy" }, { at: endFrom + 6, gesture: "thumbsUp", until: total + 30 });
  plan.bulb.push({ at: endFrom + 4, emotion: "happy" });
  return plan;
};

export const Episode: React.FC<EpisodeProps> = ({ script, timeline }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: duration } = useVideoConfig();
  const plan = React.useMemo(
    () => (script ? makePlan(script, timeline, duration) : null),
    [script, timeline, duration],
  );
  // background extras follow the episode: sleigh passes on lines with "cue": "sleigh"
  const extrasCues = React.useMemo<ExtrasCues>(() => {
    if (!script) return { sleighs: [], screen: [] };
    const span = (l: TimedLine) => ({ from: l.from, to: timeline.find((n) => n.index === l.index + 1)?.from ?? l.from + l.durationInFrames });
    const sleighs = timeline.filter((l) => script.lines[l.index]?.cue === "sleigh").map(span);
    const screen = timeline
      .filter((l) => (SHOP_CUES as readonly string[]).indexOf(script.lines[l.index]?.cue ?? "") >= 0)
      .map((l) => ({ cue: script.lines[l.index].cue as ShopCue, ...span(l), key: keyWordStart(l) }));
    const tree = timeline.filter((l) => script.lines[l.index]?.cue === "broken").map((l) => ({ key: keyWordStart(l) }));
    const board = timeline
      .filter((l) => (SCHOOL_CUES as readonly string[]).indexOf(script.lines[l.index]?.cue ?? "") >= 0)
      .map((l) => ({ cue: script.lines[l.index].cue as SchoolCue, ...span(l), key: keyWordStart(l) }));
    const phone = timeline
      .filter((l) => (PHONE_CUES as readonly string[]).indexOf(script.lines[l.index]?.cue ?? "") >= 0)
      .map((l) => ({ cue: script.lines[l.index].cue as PhoneCue, ...span(l), key: keyWordStart(l) }));
    const keys = timeline
      .filter((l) => (KEYS_CUES as readonly string[]).indexOf(script.lines[l.index]?.cue ?? "") >= 0)
      .map((l) => ({ ...span(l), key: keyWordStart(l), line: l.index }));
    const court = timeline
      .filter((l) => (COURT_CUES as readonly string[]).indexOf(script.lines[l.index]?.cue ?? "") >= 0)
      .map((l) => ({ cue: script.lines[l.index].cue as CourtCue, ...span(l), key: keyWordStart(l) }));
    return { sleighs, screen, tree, board, phone, keys, court };
  }, [script, timeline]);
  if (!script || !plan) return <AbsoluteFill style={{ background: "#222" }} />;

  const shown = plan.backgrounds.filter((b) => b.at <= frame);
  const bg = shown[shown.length - 1].name;
  // cross-dissolve from the previous background for a few frames (not into / out of a fall)
  const switchAt = shown[shown.length - 1].at;
  const prevBg = shown.length > 1 ? shown[shown.length - 2].name : null;
  const fade = prevBg && prevBg !== bg && frame - switchAt < DISSOLVE ? 1 - (frame - switchAt) / DISSOLVE : 0;
  const ground = SCENES[bg].ground;
  const cast = script.cast ?? {};
  const act = actionAt(plan.actions, frame);
  const fallScene = act.mode === "fall"; // falling: sky without ground, streaming upwards
  const wasFalling = actionAt(plan.actions, switchAt - 1).mode === "fall";
  const dissolve = fade > 0 && fallScene === wasFalling ? fade : 0;
  const stixX = cast.stix ? STIX_X[cast.stix] : 540;
  // tape overlay presence: on over every background, it shrinks into the phone screen on "phone-feed"
  const tapeIn = switchAt <= 0 ? 1 : Math.min(1, (frame - switchAt) / TAPE_FRAMES);
  const tapeK = !script.tape ? 0 : bg === "phone-feed" ? 1 - tapeIn : tapeIn;
  const speech = { timeline };
  const wears = plan.stix.filter((b) => b.wear && b.at <= frame);
  const wearing = wears.length > 0 && BODY_WEARS.indexOf(wears[wears.length - 1].wear as string) >= 0;

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ExtrasCuesContext.Provider value={extrasCues}>
      <Camera keys={plan.keys} punches={plan.punches}>
        {fallScene ? <FallBack name={bg} t={frame} /> : <BackgroundLayer name={bg} frame={frame} extras={script.extras} />}
        {dissolve > 0 && prevBg && (
          <AbsoluteFill style={{ opacity: dissolve }}>
            {fallScene ? <FallBack name={prevBg} t={frame} /> : <BackgroundLayer name={prevBg} frame={frame} extras={script.extras} />}
          </AbsoluteFill>
        )}
        {cast.stix && (
          <StixActor
            x={stixX}
            y={ground}
            flip={cast.stix === "right"}
            beats={plan.stix}
            speech={speech}
            actions={plan.actions}
            wind={bg.startsWith("neptune")}
          />
        )}
        {cast.bulb && (
          <BulbActor
            x={BULB_AT[cast.bulb].x}
            y={BULB_AT[cast.bulb].y}
            beats={plan.bulb}
            speech={speech}
            windSince={fallScene && bg.startsWith("neptune") ? act.since : undefined}
          />
        )}
        {fallScene ? (
          <>
            <FallFront name={bg} t={frame} avoidX={[stixX - 230, stixX + 230]} />
            {dissolve > 0 && prevBg && (
              <AbsoluteFill style={{ opacity: dissolve }}>
                <FallFront name={prevBg} t={frame} avoidX={[stixX - 230, stixX + 230]} />
              </AbsoluteFill>
            )}
          </>
        ) : (
          <>
            <BackgroundLayer name={bg} frame={frame} front />
            {dissolve > 0 && prevBg && (
              <AbsoluteFill style={{ opacity: dissolve }}>
                <BackgroundLayer name={prevBg} frame={frame} front />
              </AbsoluteFill>
            )}
          </>
        )}
        {plan.touchdowns.map((td) => (
          <LandingPuffs key={td} x={stixX} y={ground} k={frame - td} />
        ))}
        {cast.stix && <KeysOverlay stixX={stixX} headY={fallScene ? FALL_Y - STIX_HEAD : ground - STIX_HEAD} />}
      </Camera>
      </ExtrasCuesContext.Provider>
      {script.tape && <TapeOverlay k={tapeK} since={frame - switchAt} />}
      <Subtitles timeline={timeline} y={wearing ? SUBTITLE_Y_WEARING : undefined} />
      <HookCard text={script.hook ?? script.title} duration={HOOK_FRAMES} />
      {hasEndCard(script) && <EndCard from={plan.endFrom} cta={script.ending ?? "Follow for more!"} />}
      {script.question && timeline.length > 0 && (
        <QuestionCard
          text={script.question}
          from={questionFrom(timeline, hasEndCard(script) ? plan.endFrom : duration)}
          to={hasEndCard(script) ? plan.endFrom : duration}
        />
      )}
      {timeline.map((l) => (
        <Sequence key={l.index} from={l.from} durationInFrames={l.durationInFrames} layout="none">
          <Html5Audio src={l.src} volume={MASTER} playbackRate={VOICE_SPEED} />
        </Sequence>
      ))}
      <EpisodeSound cues={plan.cues} wind={plan.wind} timeline={timeline} total={duration} />
    </AbsoluteFill>
  );
};
