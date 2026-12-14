import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "../style";
import { STIX, Stix } from "../stix/Stix";
import { SpaceHelmet } from "../props/SpaceHelmet";
import { KeyMonster } from "../monsters/KeyMonster";

export type StixPreviewProps = { view: "full" | "face" | "helmet" | "monsters" };

// Review still for Phase 1: full body, a close-up of the face, the space helmet (EP006), or the key monsters.
export const StixPreview: React.FC<StixPreviewProps> = ({ view }) => {
  if (view === "helmet") {
    const s = 2.2;
    return (
      <AbsoluteFill style={{ backgroundColor: COLORS.yellow }}>
        <Stix
          x={540}
          y={900 + (STIX.ground - STIX.headCenter.y) * s}
          scale={s}
          expression={{ eyes: "wide", mouth: "open", brows: "worried" }}
          hat={<SpaceHelmet />}
        />
      </AbsoluteFill>
    );
  }
  if (view === "monsters") {
    return (
      <AbsoluteFill style={{ backgroundColor: COLORS.yellow }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <KeyMonster x={300} y={520} scale={1.6} t={12} tone="metal" seed={1} />
          <KeyMonster x={780} y={520} scale={1.6} t={12} tone="brass" seed={2} flip />
          <KeyMonster x={300} y={1080} scale={1.1} t={12} tone="brass" seed={3} />
          <KeyMonster x={820} y={1080} scale={1.1} t={12} tone="metal" seed={4} flip />
        </svg>
      </AbsoluteFill>
    );
  }
  if (view === "face") {
    const s = 2.6;
    return (
      <AbsoluteFill style={{ backgroundColor: COLORS.yellow }}>
        <Stix x={540} y={900 + (STIX.ground - STIX.headCenter.y) * s} scale={s} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.yellow }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <ellipse cx={540} cy={1404} rx={150} ry={22} fill={COLORS.yellowDark} />
      </svg>
      <Stix x={540} y={1400} />
    </AbsoluteFill>
  );
};
