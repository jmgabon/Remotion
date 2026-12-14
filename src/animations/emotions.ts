import type { StixExpression } from "../characters/stix/Stix";
import type { BulbExpression } from "../characters/bulb/Bulb";

// The emotion set. Script beats name one of these; the actor turns it into a face,
// extras and a bit of body motion.

export const EMOTIONS = ["neutral", "happy", "worried", "angry", "shocked", "confused", "panicked"] as const;
export type Emotion = (typeof EMOTIONS)[number];

export type Extra = "blush" | "sweat" | "anger" | "question" | "shock";

export type EmotionDef = {
  stix: StixExpression;
  bulb: BulbExpression;
  extras: Extra[];
  /** baseline head tilt (deg) while the emotion is held */
  tilt?: number;
  /** one-off body reaction when the emotion starts */
  body?: "bounce" | "jump" | "shake";
};

export const EMOTION_DEFS: Record<Emotion, EmotionDef> = {
  neutral: {
    stix: { eyes: "open", brows: "neutral", mouth: "smile", look: { x: 3, y: 1 } },
    bulb: { eyes: "half", brows: "none", mouth: "flat" },
    extras: [],
  },
  happy: {
    stix: { eyes: "happy", brows: "up", mouth: "grin" },
    bulb: { eyes: "happy", brows: "none", mouth: "smile" },
    extras: ["blush"],
    body: "bounce",
  },
  worried: {
    stix: { eyes: "open", brows: "worried", mouth: "wavy", look: { x: -5, y: 3 } },
    bulb: { eyes: "open", brows: "worried", mouth: "wavy", look: { x: -4, y: 2 } },
    extras: ["sweat"],
    tilt: -4,
  },
  angry: {
    stix: { eyes: "open", brows: "angry", mouth: "frown", look: { x: 0, y: 4 } },
    bulb: { eyes: "open", brows: "angry", mouth: "frown" },
    extras: ["anger"],
    body: "shake",
  },
  shocked: {
    stix: { eyes: "wide", brows: "up", mouth: "open", look: { x: 0, y: 0 } },
    bulb: { eyes: "wide", brows: "up", mouth: "open" },
    extras: ["shock"],
    body: "jump",
  },
  confused: {
    stix: { eyes: "open", brows: "signature", mouth: "wavy", look: { x: 5, y: -4 } },
    bulb: { eyes: "open", brows: "signature", mouth: "wavy", look: { x: 4, y: -3 } },
    extras: ["question"],
    tilt: 9,
  },
  // falling / total-disaster face: tiny pupils staring up, worried brows, screaming mouth
  panicked: {
    stix: { eyes: "wide", brows: "worried", mouth: "open", look: { x: 0, y: -6 } },
    bulb: { eyes: "wide", brows: "worried", mouth: "open", look: { x: 0, y: -4 } },
    extras: ["sweat", "shock"],
  },
};
