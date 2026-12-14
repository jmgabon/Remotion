import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../characters/style";
import { FONTS } from "../fonts";
import type { TimedLine, Word } from "../voice/episodeAudio";

// Word-by-word subtitles: short pages of 1–3 words, the word being said is highlighted.
// Sits in the Shorts safe area: under the characters' faces, above the bottom app UI
// (channel name / caption), clear of the right-hand like/comment buttons.

export const SUBTITLE_SAFE = {
  /** vertical centre of the subtitle block */
  y: 1270,
  /** horizontal centre: nudged left of 540 to stay clear of the right-side buttons */
  x: 500,
  maxWidth: 820,
} as const;

const MAX_WORDS = 3;
const MAX_CHARS = 14;
const BREAK_GAP = 0.35; // seconds of silence that start a new page
const HOLD = 0.25; // keep a page up this long after its last word (if nothing follows)

type Page = { words: Word[]; start: number; end: number; speaker: string };

const endsSentence = (w: string) => /[.!?…,;:]["')\]]?$/.test(w);

/** Split each line's words into short pages. Pages never cross from one line to the next. */
export const buildPages = (timeline: TimedLine[]): Page[] => {
  const pages: Page[] = [];
  for (const line of timeline) {
    let cur: Word[] = [];
    const flush = () => {
      if (!cur.length) return;
      pages.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end, speaker: line.character });
      cur = [];
    };
    line.words.forEach((w, i) => {
      const prev = line.words[i - 1];
      const chars = cur.reduce((n, x) => n + x.word.length + 1, 0) + w.word.length;
      if (cur.length && (cur.length >= MAX_WORDS || chars > MAX_CHARS || (prev && w.start - prev.end > BREAK_GAP))) {
        flush();
      }
      cur.push(w);
      if (endsSentence(w.word)) flush();
    });
    flush();
  }
  // Each page stays up until the next one starts (short gaps) or HOLD after its last word.
  pages.forEach((p, i) => {
    const next = pages[i + 1];
    p.end = next ? Math.min(next.start, p.end + HOLD) : p.end + HOLD;
  });
  return pages;
};

export type SubtitlesProps = {
  timeline: TimedLine[];
  /** override the position for a scene where the default spot covers something */
  y?: number;
  x?: number;
  fontSize?: number;
};

export const Subtitles: React.FC<SubtitlesProps> = ({
  timeline,
  y = SUBTITLE_SAFE.y,
  x = SUBTITLE_SAFE.x,
  fontSize = 96,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pages = React.useMemo(() => buildPages(timeline), [timeline]);
  const page = pages.find((p) => t >= p.start && t < p.end);
  if (!page) return null;

  const pageFrame = Math.round(page.start * fps);
  const pop = spring({ frame: frame - pageFrame, fps, config: { damping: 14, stiffness: 220, mass: 0.6 } });
  // the word being said = last word that has started (stays lit through tiny gaps)
  const active = page.words.reduce((a, w, i) => (t >= w.start ? i : a), 0);

  return (
    <div
      style={{
        position: "absolute",
        left: x - SUBTITLE_SAFE.maxWidth / 2,
        top: y,
        width: SUBTITLE_SAFE.maxWidth,
        transform: `translateY(-50%) scale(${interpolate(pop, [0, 1], [0.8, 1])})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: fontSize * 0.42,
        rowGap: fontSize * 0.02,
        fontFamily: FONTS.display,
        fontSize,
        lineHeight: 1.05,
        letterSpacing: fontSize * 0.02,
        textTransform: "uppercase",
        textAlign: "center",
      }}
    >
      {page.words.map((w, i) => {
        const on = i === active;
        const wf = Math.round(w.start * fps);
        const bump = on ? spring({ frame: frame - wf, fps, config: { damping: 10, stiffness: 300, mass: 0.4 } }) : 1;
        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              display: "inline-block",
              padding: `0 ${fontSize * 0.06}px`,
              transformOrigin: "50% 60%",
              color: on ? COLORS.yellow : COLORS.skin,
              WebkitTextStroke: `${fontSize * 0.16}px ${COLORS.ink}`,
              paintOrder: "stroke fill",
              textShadow: `0 ${fontSize * 0.07}px 0 ${COLORS.ink}`,
              transform: `scale(${on ? interpolate(bump, [0, 1], [1, 1.12]) : 1}) rotate(${on ? -2 : 0}deg)`,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
