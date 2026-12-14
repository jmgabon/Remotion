import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../characters/style";
import { FONTS } from "../fonts";

// Hook card (first 2 s) and ending card. Both sit in the top half so the characters stay visible,
// below the Shorts top bar (y > 150). Flat colours + thick ink outline, same look as the subtitles.

const outlined = (size: number, color: string): React.CSSProperties => ({
  fontFamily: FONTS.display,
  fontSize: size,
  lineHeight: 1.05,
  color,
  textTransform: "uppercase",
  textAlign: "center",
  WebkitTextStroke: `${size * 0.16}px ${COLORS.ink}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${size * 0.08}px 0 ${COLORS.ink}`,
});

/** Lines the hook wraps to at font size `size` in the 960 px card (Luckiest Guy caps ≈ 0.66 em per character). */
const hookLines = (words: string[], size: number) => {
  const max = 940 / (size * 0.66);
  let lines = 1;
  let len = 0;
  for (const w of words) {
    if (len && len + 1 + w.length > max) {
      lines++;
      len = w.length;
    } else len += (len ? 1 : 0) + w.length;
  }
  return lines;
};

/** Font size that keeps a hook of any length inside the card, on at most 2 lines when it can (down to
 *  100 px): a 3-line card reaches y ~650 and covers the top of Stix's head on the frame-0 close-up
 *  (EP003: it hid the Santa hat, the one Christmas thing on screen). */
const hookSize = (text: string) => {
  const words = text.toUpperCase().split(/\s+/).filter(Boolean);
  const longest = Math.max(...words.map((w) => w.length));
  let size = Math.min(160, 900 / Math.max(6, longest * 0.6), 4400 / Math.max(20, text.length));
  while (size > 100 && hookLines(words, size) > 2) size -= 2;
  return size;
};

/** Big hook text for the first `duration` frames: readable at full size on frame 0 (it is the first
 *  frame viewers see in the feed), settles from a slight punch, wiggles, flies up and out. */
export const HookCard: React.FC<{ text: string; duration: number }> = ({ text, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame >= duration) return null;
  const inP = spring({ frame, fps, config: { damping: 9, stiffness: 180, mass: 0.6 } });
  const out = interpolate(frame, [duration - 8, duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const size = hookSize(text);
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 175,
          width: 960,
          transform: `translateY(${-out * 500}px) scale(${interpolate(inP, [0, 1], [1.12, 1])}) rotate(${-3 + Math.sin(frame * 0.25) * 1.2}deg)`,
          opacity: 1 - out,
          ...outlined(size, COLORS.yellow),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Emoji (👇 🎄 …) are drawn by the system emoji font: no ink stroke on them, it would smear them. */
const EMOJI = /(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)/u;

/** Font size that keeps a short question inside the pill on at most two lines. */
const questionSize = (text: string) => {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  return Math.min(92, 760 / Math.max(6, longest * 0.62), 2600 / Math.max(16, text.length));
};

/** On-screen comment question (script.json "question"), text only, no voice. Pops in at `from`
 *  (the last line) in the hook card's spot (top of the screen, above every face and the captions)
 *  and stays to the very last frame: the video still ends right after the last line, so the loop
 *  into frame 0 is kept (frame 0 shows the hook card in the same spot). With an ending card it
 *  stops where the card starts (`to`), as both use the top of the screen. */
export const QuestionCard: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const frame = useCurrentFrame() - from;
  const { fps } = useVideoConfig();
  if (frame < 0 || frame >= to - from) return null;
  const pop = spring({ frame, fps, config: { damping: 10, stiffness: 160, mass: 0.6 } });
  const size = questionSize(text);
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 200,
          maxWidth: 900,
          padding: `${size * 0.32}px ${size * 0.5}px ${size * 0.18}px`,
          background: COLORS.bowTie,
          border: `12px solid ${COLORS.ink}`,
          borderRadius: 50,
          boxShadow: `0 14px 0 ${COLORS.ink}`,
          transform: `scale(${pop * (1 + Math.max(0, Math.sin((frame - 12) * 0.2)) * 0.04)}) rotate(-2deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        <div style={outlined(size, COLORS.yellow)}>
          {text.split(EMOJI).map((part, i) =>
            EMOJI.test(part) ? (
              <span key={i} style={{ WebkitTextStroke: 0, textShadow: "none" }}>
                {part}
              </span>
            ) : (
              <React.Fragment key={i}>{part}</React.Fragment>
            ),
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Ending card: channel name, tagline and a call to action. `from` = first frame of the card. */
export const EndCard: React.FC<{ from: number; cta: string }> = ({ from, cta }) => {
  const frame = useCurrentFrame() - from;
  const { fps } = useVideoConfig();
  if (frame < 0) return null;
  const at = (delay: number) => spring({ frame: frame - delay, fps, config: { damping: 10, stiffness: 160, mass: 0.6 } });
  const panel = at(0);
  return (
    <AbsoluteFill style={{ alignItems: "center", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 170,
          width: 900,
          padding: "36px 30px 40px",
          background: COLORS.yellow,
          border: `14px solid ${COLORS.ink}`,
          borderRadius: 60,
          boxShadow: `0 18px 0 ${COLORS.ink}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          transform: `translateY(${interpolate(panel, [0, 1], [-700, 0])}px) rotate(-2deg)`,
        }}
      >
        <div style={{ ...outlined(118, COLORS.skin), transform: `scale(${at(6)})` }}>Dorky Facts</div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 40,
            color: COLORS.ink,
            textAlign: "center",
            transform: `scale(${at(10)})`,
          }}
        >
          Facts for curious dorks. (That's you.)
        </div>
        <div
          style={{
            ...outlined(64, COLORS.skin),
            background: COLORS.bowTie,
            border: `10px solid ${COLORS.ink}`,
            borderRadius: 50,
            padding: "18px 44px 8px",
            transform: `scale(${at(16) * (1 + Math.max(0, Math.sin((frame - 16) * 0.2)) * 0.05)})`,
          }}
        >
          {cta}
        </div>
      </div>
    </AbsoluteFill>
  );
};
