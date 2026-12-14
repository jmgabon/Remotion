import React from "react";
import { Html5Audio, Sequence, staticFile } from "remotion";
import type { TimedLine } from "../voice/episodeAudio";

// Phase 10: sound effects + music bed, placed automatically from the episode plan.
// Files + licenses: CREDITS.md. Levels (REFERENCE-RULES.md §6) were measured with ffmpeg loudnorm:
// voices ≈ −20 LUFS, so each gain below puts a sound N dB under the voice.
const dB = (d: number) => Math.pow(10, d / 20);

/** whole-mix gain on voices, SFX and music */
export const MASTER = dB(2.7); // +2.7 dB, not more: voice peaks hit −1.5 dBTP (Remotion has no limiter) → mix ≈ −16.5 LUFS
const DUCK = dB(-5); // SFX that land while someone speaks
const MIN_GAP = 10; // frames between two sound effects (the more important one wins)
const RAMP = 4; // frames for the music to duck / come back

type SoundDef = { file: string; gain: number; rank: number; trim?: number }; // trim = seconds of silence at the file start to skip
// gain = file loudness → target (voice − N dB); rank: lower wins a clash
export const SOUNDS = {
  hit: { file: "sfx/land-thud.mp3", gain: dB(-21), rank: 0, trim: 0.62 }, // bass slam on frame 0, ~10 dB under
  fall: { file: "sfx/fall-whistle.mp3", gain: dB(-21), rank: 1, trim: 0.1 }, // −8.9 → −30
  land: { file: "sfx/land-thud.mp3", gain: dB(-19), rank: 1, trim: 0.62 }, // file is silent for 0.65 s // −9.8 → −29
  whoosh: { file: "sfx/whoosh-a.mp3", gain: dB(-13), rank: 2 }, // −17.8 → −31
  whooshB: { file: "sfx/whoosh-b.mp3", gain: dB(-12), rank: 2 }, // −19.2 → −31
  pop: { file: "sfx/hit-pop.mp3", gain: dB(-17), rank: 3 }, // ~14 dB under
} satisfies Record<string, SoundDef>;
export type SoundName = keyof typeof SOUNDS;

const WIND = { file: "sfx/wind.mp3", gain: dB(-7.5), trim: 0.7 }; // −32.7 → −40 (20 under)
const MUSIC = { file: "music/numskull.mp3", pause: dB(-18), speech: dB(-23) }; // −19.9 → 18 / 23 under the voice (user wanted audible music)

export type Cue = { at: number; sound: SoundName; line: number; forced?: boolean };
export type Span = { from: number; to: number };

/** drop the less important of two effects closer than MIN_GAP frames; alternate the two whooshes */
export const settleCues = (cues: Cue[]): Cue[] => {
  const kept: Cue[] = [];
  [...cues]
    .sort((a, b) => SOUNDS[a.sound].rank - SOUNDS[b.sound].rank || a.at - b.at)
    .forEach((c) => {
      if (c.forced || !kept.some((k) => Math.abs(k.at - c.at) < MIN_GAP)) kept.push(c);
    });
  kept.sort((a, b) => a.at - b.at);
  let w = 0;
  return kept.map((c) => (c.sound === "whoosh" ? { ...c, sound: w++ % 2 ? "whooshB" : "whoosh" } : c));
};

export const EpisodeSound: React.FC<{ cues: Cue[]; wind: Span[]; timeline: TimedLine[]; total: number }> = ({
  cues,
  wind,
  timeline,
  total,
}) => {
  const speaking = (f: number) => timeline.some((l) => f >= l.from && f < l.from + l.durationInFrames);
  // music level per frame: low under speech, back up in pauses, RAMP-frame moving average
  const music = React.useMemo(() => {
    const raw = Array.from({ length: total }, (_, f) => (speaking(f) ? MUSIC.speech : MUSIC.pause));
    return raw.map((_, f) => {
      let s = 0;
      for (let k = f - RAMP; k <= f + RAMP; k++) s += raw[Math.min(total - 1, Math.max(0, k))];
      return s / (2 * RAMP + 1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeline, total]);
  return (
    <>
      <Html5Audio src={staticFile(MUSIC.file)} loop volume={(f) => MASTER * (music[f] ?? MUSIC.pause)} />
      {cues.map((c, i) => {
        const s: SoundDef = SOUNDS[c.sound];
        const duck = c.at > 0 && speaking(c.at) ? DUCK : 1;
        return (
          <Sequence key={i} from={c.at} layout="none">
            <Html5Audio src={staticFile(s.file)} trimBefore={Math.round((s.trim ?? 0) * 30)} volume={MASTER * s.gain * duck} />
          </Sequence>
        );
      })}
      {wind.map((w, i) => (
        <Sequence key={`w${i}`} from={w.from} durationInFrames={w.to - w.from} layout="none">
          <Html5Audio
            src={staticFile(WIND.file)}
            trimBefore={Math.round(WIND.trim * 30)}
            loop
            volume={(f) => MASTER * WIND.gain * Math.min(1, f / 8, (w.to - w.from - f) / 8)}
          />
        </Sequence>
      ))}
    </>
  );
};
