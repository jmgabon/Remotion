import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { KeyMonster } from "../../characters/monsters/KeyMonster";
import { ExtrasCuesContext } from "./SceneExtras";

// Key-monster moments for the "Jupiter Incident 2011" tape (cue "keys", needs a Jupiter / space scene).
// The FIRST "keys" cue of the episode is the swarm: 4 keys close in on Stix's helmet from both edges and
// stay until the line ends. Later cues are one key peeking in from the right (the loop's "JINGLING").
// The bow centre sits ~230 px to either side of Stix's head, so the keys never cover his face.
// Frame 0 of the swarm is already visible at screen y ~800–1070 (clear of the hook card, which ends ~y 490).

export const KEYS_CUES = ["keys"] as const;
export type KeysCueName = (typeof KEYS_CUES)[number];

export type KeyCue = {
  from: number;
  to: number;
  /** frame of the line's key word: the keys close in / the single key slides in */
  key: number;
  /** 0-based script line, used for the swarm-vs-peek choice */
  line?: number;
};

const AX = 232; // bow centre x offset from Stix's head x
const AY = 40; // bow centre y offset from Stix's head centre

// offsets + sizes of the four swarm keys (flip = shaft trails away from Stix)
const SWARM = [
  { dx: -AX, dy: -6, flip: true, scale: 0.72, tone: "brass" as const },
  { dx: -AX - 14, dy: 124, flip: true, scale: 0.6, tone: "metal" as const },
  { dx: AX + 4, dy: -22, flip: false, scale: 0.78, tone: "metal" as const },
  { dx: AX + 22, dy: 112, flip: false, scale: 0.62, tone: "brass" as const },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type KeysOverlayProps = {
  /** Stix's feet x (scene coordinates) */
  stixX: number;
  /** Stix's head centre y (scene coordinates) */
  headY: number;
};

export const KeysOverlay: React.FC<KeysOverlayProps> = ({ stixX, headY }) => {
  const t = useCurrentFrame();
  const cues = React.useContext(ExtrasCuesContext).keys ?? [];
  if (!cues.length) return null;
  const first = cues[0];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {cues.map((cue, i) => {
        if (t < cue.from - 4 || t > cue.to + 10) return null;
        // fade out as the line/background ends (keys are gone when the reveal starts)
        const vis = interpolate(t, [cue.to, cue.to + 8], [1, 0], clamp);
        if (vis <= 0) return null;
        const k = Math.max(0, t - cue.key);
        const swarm = cue === first;
        if (swarm) {
          // close in from a little further out over the line, then hold and bob
          const close = Math.min(1, k / 36);
          return (
            <g key={i} opacity={vis}>
              {SWARM.map((s, j) => {
                const spread = 1.24 - 0.24 * close;
                const x = stixX + s.dx * spread;
                const y = headY + AY + s.dy;
                return (
                  <KeyMonster
                    key={j}
                    x={x}
                    y={y}
                    scale={s.scale}
                    flip={s.flip}
                    t={t}
                    seed={j + 1}
                    tone={s.tone}
                  />
                );
              })}
            </g>
          );
        }
        // one key peeks in from the right edge on the key word, bow first
        const slide = Math.min(1, k / 10);
        const x = stixX + AX + 10 + (1 - slide) * 250;
        return (
          <g key={i} opacity={vis}>
            <KeyMonster x={x} y={headY + AY + 10} scale={0.9} t={t} seed={9} tone="brass" />
          </g>
        );
      })}
    </svg>
  );
};
