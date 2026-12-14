import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { COLORS, LINE } from "../../characters/style";
import { EARTH_SURFACE, EarthSurfaceBack, EarthSurfaceFront } from "../../backgrounds/earth/EarthSurface";
import { Beat, BulbActor, StixActor } from "../Actors";
import { Camera, CamKey } from "../Camera";

// Phase 3 review clip (10 s): idle + blink, 6 emotions, 4 gestures (+ fixed thumbs-up),
// slow zoom, punch zooms, pan Stix → Bulb → Stix. The label at the top is test-only.

const STIX_X = 420;
const BULB = { x: 850, y: 1010 };

const STIX_BEATS: Beat[] = [
  { at: 0, emotion: "neutral" },
  { at: 36, emotion: "happy" },
  { at: 56, emotion: "worried" },
  { at: 76, emotion: "angry" },
  { at: 96, emotion: "shocked" },
  { at: 116, emotion: "confused" },
  { at: 136, emotion: "neutral" },
  { at: 138, gesture: "headTilt", until: 164 },
  { at: 166, gesture: "point", until: 194 },
  { at: 196, gesture: "facepalm", until: 226 },
  { at: 228, gesture: "shrug", until: 256 },
  { at: 280, emotion: "happy" },
  { at: 282, gesture: "thumbsUp", until: 300 },
];

const BULB_BEATS: Beat[] = [
  { at: 0, emotion: "neutral" },
  { at: 98, emotion: "shocked" },
  { at: 118, emotion: "confused" },
  { at: 136, emotion: "neutral" },
  { at: 264, emotion: "shocked" },
  { at: 282, emotion: "happy" },
];

const CAMERA: CamKey[] = [
  { at: 0, zoom: 1, x: 540, y: 960 },
  { at: 136, zoom: 1.45, x: STIX_X, y: 900 }, // slow zoom-in during emotions
  { at: 146, zoom: 1.2, x: 480, y: 1000 }, // ease back out for arm gestures
  { at: 256, zoom: 1.2, x: 480, y: 1000 },
  { at: 270, zoom: 1.7, x: BULB.x, y: BULB.y }, // pan to Bulb
  { at: 282, zoom: 1.7, x: BULB.x, y: BULB.y },
  { at: 296, zoom: 1.2, x: 480, y: 1000 }, // pan back
];

const LABELS: [number, string][] = [
  [0, "IDLE + BLINK"],
  [36, "HAPPY"],
  [56, "WORRIED"],
  [76, "ANGRY + PUNCH"],
  [96, "SHOCKED + PUNCH"],
  [116, "CONFUSED"],
  [136, "HEAD TILT"],
  [166, "POINT"],
  [196, "FACEPALM"],
  [228, "SHRUG"],
  [256, "PAN TO BULB"],
  [280, "THUMBS UP"],
];

const Label: React.FC = () => {
  const frame = useCurrentFrame();
  const text = [...LABELS].reverse().find(([at]) => at <= frame)?.[1] ?? "";
  return (
    <div
      style={{
        position: "absolute",
        top: 90,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: COLORS.yellow,
          border: `${LINE.detail}px solid ${COLORS.ink}`,
          borderRadius: 40,
          padding: "14px 40px",
          fontFamily: "Arial Black, Arial, sans-serif",
          fontSize: 56,
          color: COLORS.ink,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const AnimationTest: React.FC = () => (
  <AbsoluteFill>
    <Camera keys={CAMERA} punches={[76, 96]}>
      <EarthSurfaceBack time="day" />
      <StixActor x={STIX_X} y={EARTH_SURFACE.ground} beats={STIX_BEATS} />
      <BulbActor x={BULB.x} y={BULB.y} beats={BULB_BEATS} />
      <EarthSurfaceFront time="day" />
    </Camera>
    <Label />
  </AbsoluteFill>
);
