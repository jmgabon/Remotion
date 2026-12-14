import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS } from "../characters/style";

// Light "analog tape" overlay for the fake black-box recording (EP006). Screen space, drawn over the
// camera but under the hook card / captions:
//   • blinking red REC ● + "REC"
//   • "NOV 21 2011" date stamp + a running timecode (top-right)
//   • a "PLAY ▶ SP" line (bottom-left)
//   • thin scanlines + four corner brackets
//   • a small jitter burst when the tape comes in, then a 1 px wobble
// `k` = presence 0..1. When it drops (the reveal), the whole overlay shrinks toward the phone screen
// (540,800) so the tape visibly becomes the video on the phone. Effects are CSS/text only: cheap on the i5.
// No blur and no noise, and no gradients beyond the scanline stripes.

const MONO = "'Courier New', ui-monospace, monospace";
const RED = "#FF3B3B";
const PAPER = "#F4F6F8";
const shadow = "0 4px 0 rgba(0,0,0,0.65)";

const Corner: React.FC<{ x: number; y: number; sx: number; sy: number }> = ({ x, y, sx, sy }) => (
  <path
    d={`M ${x} ${y + sy * 64} L ${x} ${y} L ${x + sx * 64} ${y}`}
    fill="none"
    stroke={PAPER}
    strokeWidth={7}
    strokeLinecap="round"
    opacity={0.55}
  />
);

export type TapeOverlayProps = {
  /** 0..1 presence (0 = hidden, 1 = full screen) */
  k: number;
  /** frames since the tape came in: a short jitter burst at the start */
  since?: number;
};

export const TapeOverlay: React.FC<TapeOverlayProps> = ({ k, since }) => {
  const frame = useCurrentFrame();
  if (k <= 0.001) return null;

  const two = (n: number) => (n < 10 ? `0${n}` : String(n));
  const sec = Math.floor(frame / 30);
  const time = `00:${two(Math.floor(sec / 60) % 60)}:${two(sec % 60)}:${two(frame % 30)}`;

  // jitter: a burst when the tape cuts in, then a tiny always-on wobble
  const burst = since !== undefined && since < 12 ? (1 - since / 12) * 8 : 0;
  const amp = burst + 0.9;
  const dx = Math.sin(frame * 2.7) * amp;
  const dy = Math.cos(frame * 3.9) * amp * 0.7;

  const scale = 0.42 + 0.58 * k;
  const recOn = Math.floor(frame / 15) % 2 === 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          transformOrigin: "540px 800px",
          opacity: Math.min(1, k * 1.25),
        }}
      >
        {/* scanlines */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(to bottom, rgba(0,0,0,0.26) 0px, rgba(0,0,0,0.26) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)",
            opacity: 0.55,
          }}
        />
        {/* corner brackets */}
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <Corner x={30} y={30} sx={1} sy={1} />
          <Corner x={1050} y={30} sx={-1} sy={1} />
          <Corner x={30} y={1890} sx={1} sy={-1} />
          <Corner x={1050} y={1890} sx={-1} sy={-1} />
        </svg>

        {/* REC, top-left, clear of the hook card (y 452) */}
        <div style={{ position: "absolute", left: 56, top: 448, display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: RED,
              boxShadow: `0 0 18px ${RED}`,
              opacity: recOn ? 1 : 0.18,
            }}
          />
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 54, letterSpacing: 4, color: PAPER, textShadow: shadow }}>
            REC
          </div>
        </div>
        <div style={{ position: "absolute", left: 56, top: 510, fontFamily: MONO, fontSize: 30, letterSpacing: 2, color: PAPER, opacity: 0.85, textShadow: shadow }}>
          TAPE 01
        </div>

        {/* date stamp + timecode, top-right */}
        <div style={{ position: "absolute", right: 56, top: 448, textAlign: "right", fontFamily: MONO, color: PAPER, textShadow: shadow }}>
          <div style={{ fontSize: 44, letterSpacing: 2 }}>NOV 21 2011</div>
          <div style={{ fontSize: 30, letterSpacing: 2, opacity: 0.85, marginTop: 4 }}>{time}</div>
        </div>

        {/* PLAY, bottom-left */}
        <div style={{ position: "absolute", left: 56, top: 1420, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, color: PAPER, textShadow: shadow }}>
          <div style={{ fontSize: 34, letterSpacing: 2 }}>{"\u25B6 PLAY"}</div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 24,
              border: `3px solid ${PAPER}`,
              borderRadius: 6,
              padding: "0 8px",
              opacity: 0.85,
            }}
          >
            SP
          </div>
        </div>

        {/* a faint yellow timestamp line, like the tape's camcorder text */}
        <div style={{ position: "absolute", left: 56, top: 1470, fontFamily: MONO, fontSize: 24, letterSpacing: 2, color: COLORS.yellow, opacity: 0.8, textShadow: shadow }}>
          JUPITER / CAM 02
        </div>
      </div>
    </AbsoluteFill>
  );
};
