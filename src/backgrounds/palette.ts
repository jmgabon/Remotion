// Background colours (Phase 2). Characters keep using src/characters/style.ts.

export const JUPITER = {
  cream: "#FBE3B8",
  light: "#F4BE85",
  orange: "#EE9A5E",
  rust: "#DE6B48",
  spot: "#E8553A",
  spotDark: "#B9472F",
} as const;

export const EARTH = {
  ocean: "#4C9BF0",
  shallow: "#7DB9F5",
  land: "#7CC36A",
  desert: "#E9D08E",
  ice: "#F2F7FB",
  cloud: "#FFFFFF",
} as const;

export const SPACE = {
  sky: "#1B1836",
  star: "#FFF6D8",
} as const;

// Jupiter cloud scene: stepped sky bands (top → horizon), no gradients.
export const JUPITER_SKY = {
  day: ["#E8875A", "#EE9966", "#F3AB74", "#F7BE85"],
  night: ["#1B1836", "#241F45", "#2E2754", "#3A3166"],
} as const;

export type CloudPalette = { body: string; shade: string; swirl: string };

export const CLOUD_PALETTES = {
  jupiter: { body: JUPITER.cream, shade: JUPITER.light, swirl: JUPITER.orange },
  jupiterNight: { body: "#9C8BB8", shade: "#7A6A9E", swirl: "#5E4F84" },
  earth: { body: "#FFFFFF", shade: "#DCE9F7", swirl: "#A9C7E8" },
  neptune: { body: "#E3EEFF", shade: "#AFCBF5", swirl: "#7FA6EE" },
  neptuneNight: { body: "#6C80C4", shade: "#5367AC", swirl: "#3F5194" },
} satisfies Record<string, CloudPalette>;

// Neptune (EP002): ice-giant blues, Great Dark Spot, pinkish-grey Triton.
export const NEPTUNE = {
  pale: "#CFE0FF",
  light: "#8DB4F5",
  mid: "#5B8DEB",
  deep: "#3A68D2",
  dark: "#24479E",
  spot: "#1B3578",
  streak: "#F2F7FF",
  triton: "#E6CFC6",
  tritonDark: "#C4A79E",
} as const;

// Neptune cloud scene: stepped sky bands (top → horizon), like JUPITER_SKY.
export const NEPTUNE_SKY = {
  day: ["#2B54B8", "#3767CB", "#467CDB", "#5A92E6"],
  night: ["#0E1535", "#141E47", "#1B2858", "#233469"],
} as const;

