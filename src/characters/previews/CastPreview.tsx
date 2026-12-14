import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "../style";
import { Stix } from "../stix/Stix";
import { Bulb } from "../bulb/Bulb";

export type CastPreviewProps = { view: "lineup" | "bulb" };

// Review stills for Phase 1: the whole cast together, or Bulb's light states up close.
export const CastPreview: React.FC<CastPreviewProps> = ({ view }) => {
  if (view === "bulb") {
    const s = 1.6;
    return (
      <AbsoluteFill style={{ backgroundColor: COLORS.yellow }}>
        <Bulb x={540} y={430} scale={s} />
        <Bulb
          x={540}
          y={930}
          scale={s}
          rays
          expression={{ eyes: "wide", mouth: "open", brows: "up" }}
          pose={{ armR: { upper: 150, lower: 10, hand: "point" } }}
        />
        <Bulb
          x={540}
          y={1430}
          scale={s}
          light="off"
          expression={{ eyes: "closed", mouth: "frown" }}
          pose={{ tilt: -12 }}
        />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.yellow }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <ellipse cx={440} cy={1404} rx={150} ry={22} fill={COLORS.yellowDark} />
        <ellipse cx={800} cy={1404} rx={60} ry={12} fill={COLORS.yellowDark} />
      </svg>
      <Stix x={440} y={1400} expression={{ look: { x: 5, y: -2 } }} />
      <Bulb x={800} y={720} expression={{ look: { x: -5, y: 2 } }} />
    </AbsoluteFill>
  );
};
