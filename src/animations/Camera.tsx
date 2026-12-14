import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// Virtual camera for a 1080x1920 scene. Wrap the scene (backgrounds + actors) in <Camera>;
// keep captions/subtitles outside it so they stay still.

export type CamKey = {
  at: number;
  zoom: number;
  /** scene point to centre on */
  x: number;
  y: number;
  /** the stretch arriving at this key is a steady creep (linear), not an eased move */
  linear?: boolean;
};

/** Moves ramp up fast, peak at ~40 % of the move, then settle slowly (measured on reference shorts). */
export const MOVE_EASE = Easing.bezier(0.5, 0, 0.3, 1);

export type CameraProps = {
  /** hold/move keyframes: the camera eases from one key to the next */
  keys: CamKey[];
  /** frames where a punch zoom hits */
  punches?: number[];
  /** punch strength as extra zoom (0.18 = +18%) */
  punchAmount?: number;
  children: React.ReactNode;
};

/** Punch-in: snaps in over 3 frames, settles back over ~12. */
export const punchZoom = (frame: number, at: number, amount: number) => {
  const t = frame - at;
  if (t < 0) return 0;
  if (t < 3) return (amount * t) / 3;
  return amount * Math.exp(-(t - 3) / 5);
};

export const cameraAt = (frame: number, keys: CamKey[]) => {
  if (keys.length === 1 || frame <= keys[0].at) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (frame <= b.at) {
      const t = interpolate(frame, [a.at, b.at], [0, 1], {
        easing: b.linear ? (x) => x : MOVE_EASE,
      });
      return {
        at: frame,
        zoom: a.zoom + (b.zoom - a.zoom) * t,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
  }
  return keys[keys.length - 1];
};

export const Camera: React.FC<CameraProps> = ({ keys, punches = [], punchAmount = 0.16, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cam = cameraAt(frame, keys);
  const zoom = Math.max(1, cam.zoom * (1 + punches.reduce((s, p) => s + punchZoom(frame, p, punchAmount), 0)));
  // keep the view inside the scene so no edge ever shows
  const halfW = width / 2 / zoom;
  const halfH = height / 2 / zoom;
  const cx = Math.min(width - halfW, Math.max(halfW, cam.x));
  const cy = Math.min(height - halfH, Math.max(halfH, cam.y));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transformOrigin: "0 0",
          transform: `translate(${width / 2}px, ${height / 2}px) scale(${zoom}) translate(${-cx}px, ${-cy}px)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
