import { staticFile } from "remotion";

// Episode audio as written by scripts/voice.mjs and copied to public/episodes/<ep>/.
// Everything here is plain data, so it can be loaded in calculateMetadata and passed as props.

export type Word = { word: string; start: number; end: number };

/** One line-XX.json (only the fields the video uses). */
export type LineFile = {
  source: "elevenlabs" | "manual";
  character: string;
  text: string;
  durationSec: number;
  words: Word[];
  loudnessFps: number;
  /** 0..1 per video frame, measured from the MP3 */
  loudness: number[];
};

/** A line placed on the video timeline. Frames are absolute (from the start of the video). */
export type TimedLine = {
  index: number;
  character: string;
  text: string;
  src: string;
  from: number;
  durationInFrames: number;
  /** words with start/end in seconds from the start of the video */
  words: Word[];
  loudness: number[];
};

export type TimelineOptions = {
  /** frames of silence before the first line */
  leadIn?: number;
  /** frames between lines */
  gap?: number;
  /** frames after the last line */
  tail?: number;
  /** per-line frames of silence after that line (overrides `gap`; undefined = use `gap`) */
  pauseAfter?: (number | undefined)[];
  /** voice playback speed (1 = as generated; pitch is kept). Durations, words and loudness are scaled to match */
  speed?: number;
};

export const lineBase = (i: number) => `line-${i + 1 < 10 ? "0" : ""}${i + 1}`;

/** Fetch script.json + every line's JSON for an episode (run inside calculateMetadata). */
export const loadEpisode = async <S extends { lines: unknown[] }>(
  episode: string,
): Promise<{ script: S; lines: LineFile[] }> => {
  const get = async (file: string) => {
    const res = await fetch(staticFile(`episodes/${episode}/${file}`));
    if (!res.ok) {
      throw new Error(
        `Missing public/episodes/${episode}/${file}. Run: npm run voice -- episodes/${episode}`,
      );
    }
    return res.json();
  };
  const script = (await get("script.json")) as S;
  const lines = await Promise.all(script.lines.map((_, i) => get(`${lineBase(i)}.json`) as Promise<LineFile>));
  return { script, lines };
};

/** Only the line files (the Phase 5 test clip uses this). */
export const loadEpisodeLines = async (episode: string): Promise<LineFile[]> =>
  (await loadEpisode(episode)).lines;

/** Lay lines one after another and return the timeline + total length in frames. */
export const buildTimeline = (
  episode: string,
  lines: LineFile[],
  fps: number,
  { leadIn = 12, gap = 8, tail = 36, pauseAfter = [], speed = 1 }: TimelineOptions = {},
): { timeline: TimedLine[]; durationInFrames: number } => {
  let at = leadIn;
  const timeline = lines.map((l, i) => {
    if (!l.loudness) {
      throw new Error(`${lineBase(i)}.json has no loudness. Run: npm run voice -- episodes/${episode}`);
    }
    // The MP3 can run slightly past the last word, so use whichever is longer.
    const loudness = speed === 1 ? l.loudness : Array.from({ length: Math.ceil(l.loudness.length / speed) }, (_, f) => l.loudness[Math.min(l.loudness.length - 1, Math.floor(f * speed))]);
    const durationInFrames = Math.max(Math.ceil((l.durationSec / speed) * fps), loudness.length);
    const offset = at / fps;
    const t: TimedLine = {
      index: i,
      character: l.character,
      text: l.text,
      src: staticFile(`episodes/${episode}/${lineBase(i)}.mp3`),
      from: at,
      durationInFrames,
      words: l.words.map((w) => ({ word: w.word, start: w.start / speed + offset, end: w.end / speed + offset })),
      loudness,
    };
    // the last line's pause only counts if the script asked for one (otherwise `tail` follows)
    const isLast = i === lines.length - 1;
    at += durationInFrames + (pauseAfter[i] ?? (isLast ? 0 : gap));
    return t;
  });
  return { timeline, durationInFrames: at + tail };
};

/**
 * How open a character's mouth is at `frame` (0 = closed). Only that character's own lines count,
 * so a listener's mouth stays shut. Opens instantly, closes over a couple of frames (less jitter).
 */
export const mouthOpenAt = (timeline: TimedLine[], character: string, frame: number): number => {
  const level = (f: number) => {
    for (const l of timeline) {
      if (l.character !== character) continue;
      const i = f - l.from;
      if (i >= 0 && i < l.loudness.length) return l.loudness[i];
    }
    return 0;
  };
  const v = Math.max(level(frame), level(frame - 1) * 0.6, level(frame - 2) * 0.3);
  const GATE = 0.15;
  return v < GATE ? 0 : Math.min(1, ((v - GATE) / (1 - GATE)) * 1.15);
};
