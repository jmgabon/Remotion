import { continueRender, delayRender, staticFile } from "remotion";

// Channel fonts. Files live in public/fonts/ (source copy + license in /fonts).
// Luckiest Guy: Apache License 2.0, free for commercial use.

export const FONTS = {
  /** chunky cartoon display font: subtitles, title cards */
  display: "'Luckiest Guy', 'Arial Black', sans-serif",
} as const;

let loaded = false;

/** Load the fonts once; rendering waits until they are ready. Called from src/index.ts. */
export const loadFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Loading Luckiest Guy");
  const face = new FontFace("Luckiest Guy", `url(${staticFile("fonts/LuckiestGuy-Regular.ttf")}) format("truetype")`);
  face
    .load()
    .then((f) => {
      document.fonts.add(f);
      continueRender(handle);
    })
    .catch((err) => {
      console.error("Could not load Luckiest Guy", err);
      continueRender(handle);
    });
};
