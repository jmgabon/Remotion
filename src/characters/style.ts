// Dorky Facts style guide (approved 2026-12-08). Every character uses these values.

export const COLORS = {
  ink: "#1A1A1A",
  skin: "#FFFFFF",
  shade: "#DCE3EA",
  lens: "#EAF4FB",
  glare: "#FFFFFF",
  yellow: "#FFD23F",
  yellowDark: "#E8B923",
  bowTie: "#3A86FF",
  bowTieDark: "#2665CC",
  bulbOn: "#FFF3B0",
  bulbOff: "#D7DCE1",
  bulbBase: "#9AA3AD",
  blush: "#FF5A5F",
  sweat: "#8EC9FF",
} as const;

// Line weights for a character drawn at scale 1 (full-body shot in a 1080x1920 frame).
export const LINE = {
  main: 12, // outlines, stick limbs
  detail: 8, // eyebrows, mouth, teeth, glasses frame
} as const;

export const ROUND = {
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// SVG ids must be unique per instance; React's useId contains characters url() dislikes.
export const svgId = (reactId: string, name: string) =>
  `${name}-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
