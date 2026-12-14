import React from "react";
import { AbsoluteFill, random } from "remotion";
import { SPACE } from "../palette";

// Night-sky fill with deterministic stars. Reused by the space and Jupiter-night scenes.

export const Stars: React.FC<{ count?: number; maxY?: number; seed?: string }> = ({
  count = 60,
  maxY = 1920,
  seed = "stars",
}) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    {Array.from({ length: count }, (_, i) => {
      const r = 2 + random(`${seed}-r-${i}`) * 4;
      return (
        <circle
          key={i}
          cx={random(`${seed}-x-${i}`) * 1080}
          cy={random(`${seed}-y-${i}`) * maxY}
          r={r}
          fill={SPACE.star}
          opacity={0.5 + random(`${seed}-o-${i}`) * 0.5}
        />
      );
    })}
  </svg>
);

export const SpaceBackdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: SPACE.sky }}>
    <Stars />
    {children}
  </AbsoluteFill>
);
