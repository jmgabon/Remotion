import React from "react";
import { interpolate, random } from "remotion";
import { COLORS, LINE, ROUND } from "../../characters/style";
import { FONTS } from "../../fonts";
import { JUPITER, SPACE } from "../palette";
import { SCREEN, PhoneShell } from "../parts/PhoneFrame";
import { wavyBand } from "../parts/Planet";
import { ExtrasCuesContext } from "../extras/SceneExtras";
import { KeyMonster } from "../../characters/monsters/KeyMonster";

// "phone-feed" scene (EP006): the giant phone of EP004 (same frame, see parts/PhoneFrame) showing a
// generic short-video app playing the Jupiter tape. No real app name, logo, UI or creator is copied:
// "BLOOP", the icons and "@space.tape" are ours. Flat colours, ink 12/8, no gradients.
//   <PhoneFeedBack t={frame} />  <Stix y={PHONE_FEED.ground} />  <PhoneFeedFront />
// The screen acts out script lines with "cue" (no top-level "extras" needed):
//   reveal   — a "1.5M VIEWS" pill pops in the band; the video itself already shows the tape's key
//              monsters flying at Jupiter, so the pull-back reads "the KEYS were just a clip" (EP006)
//   clips    — 3 clip cards (soundwave, gamer chair, rocket) snap together into one video on the key word
//   survivor — 3 comment bubbles pop up above Bulb on the key word ("CaseOh lived!!" ×3)
//   juno     — the Jupiter video swaps to our drawn Juno probe (3 solar wings) on the key word and stays
//   years    — a "2011 → 2016" timeline with a tiny Juno crawling along it (starts on the key word)
// Safe zones (same as shop-app, measured on the EP004 render): the Bulb zoom shows scene x ~590–1050,
// y ~560–1380, so every cue card sits in the band x 650–990, y 600–755, drawn OUTSIDE the screen clip
// (like the shop's cookie card) so a card can hang over the phone's edge. The phone stands behind the
// cast, so a real bottom caption would be sliced by Stix's legs: the app caption owns the top-left
// corner (x 274–550, left of the Bulb zoom) and the video's own REC stamp moved to the top-right.
// The action rail sits at x=700, left of Bulb, so his bulb never hides the like/comment icons.

export const PHONE_FEED = {
  /** y where characters stand (same as Earth/shop, so cast spots and camera framing match) */
  ground: 1520,
} as const;

export const PHONE_CUES = ["reveal", "clips", "survivor", "juno", "years"] as const;
export type PhoneCue = (typeof PHONE_CUES)[number];
/** `key` = frame of the line's key word (the SHOUTED word / first number): cards act on it */
export type FeedCue = { cue: PhoneCue; from: number; to: number; key: number };

const W = 1080;
const H = 1920;
const ink = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };
const thin = { stroke: COLORS.ink, strokeWidth: LINE.detail, ...ROUND };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const PAL = {
  wall: ["#5E4D92", "#68569E", "#7260AA", "#7C6AB6"],
  floor: "#2E2650",
  floorLine: "#241E42",
  phone: "#241F3D",
  video: "#14112B",
  red: "#FF3B5C",
  blue: "#4C9BF0",
  blueDark: "#1B3578",
  metal: "#D7DEE6",
  metalDark: "#9AA6B4",
} as const;

/** a card pops in over the key word and fades out after its line */
const popIn = (t: number, c: FeedCue) => {
  const enter = interpolate(t, [c.from, c.from + 5], [0, 1], clamp);
  const exit = interpolate(t, [c.to, c.to + 8], [1, 0], clamp);
  return Math.min(enter, exit);
};

// ---------- the video playing on the phone ----------

// The same key monsters Stix just screamed at (KeysOverlay), baked into the video like the REC / 2011
// stamps: when the camera pulls back on "It's a meme. Fake black-box tapes." the keys are visibly part
// of a 1.5M-view clip, not real. Two keys, above the planet's shoulders, so they stay clear of the
// app caption (y ≤ 390), the REC stamp, the action rail (x 700, y ≥ 950) and Stix's helmet (top y 686).
// They fade out with the planet when the `juno` cue swaps the video to the real probe (line 8), so the
// fake keys leave with the meme instead of floating next to NASA's spacecraft.
const VIDEO_KEYS = [
  { x: 326, y: 520, scale: 0.5, flip: true, tone: "brass" as const, seed: 1 },
  { x: 758, y: 538, scale: 0.52, flip: false, tone: "metal" as const, seed: 2 },
];

const VideoKeys: React.FC<{ t: number; opacity?: number }> = ({ t, opacity = 1 }) => {
  if (opacity <= 0) return null;
  return (
    <g opacity={opacity}>
      {VIDEO_KEYS.map((k, i) => (
        <KeyMonster key={i} x={k.x} y={k.y} scale={k.scale} flip={k.flip} t={t} seed={k.seed} tone={k.tone} />
      ))}
    </g>
  );
};

/** Our drawn Juno probe: hexagonal body, antenna, 3 solar wings. Local units, body ~60 px wide. */
export const Juno: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({ x, y, scale = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    {/* solar wings (left, right, bottom): blue panels with a grid */}
    {[
      { x: -104, y: -15, w: 70, h: 30, grid: "v" as const },
      { x: 34, y: -15, w: 70, h: 30, grid: "v" as const },
      { x: -15, y: 36, w: 30, h: 62, grid: "h" as const },
    ].map((p, i) => (
      <g key={i}>
        <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill={PAL.blue} {...thin} strokeWidth={5} />
        {[1, 2, 3].map((n) =>
          p.grid === "v" ? (
            <path key={n} d={`M ${p.x + (p.w / 4) * n} ${p.y + 3} L ${p.x + (p.w / 4) * n} ${p.y + p.h - 3}`} stroke={PAL.blueDark} strokeWidth={3} />
          ) : (
            <path key={n} d={`M ${p.x + 3} ${p.y + (p.h / 4) * n} L ${p.x + p.w - 3} ${p.y + (p.h / 4) * n}`} stroke={PAL.blueDark} strokeWidth={3} />
          ),
        )}
      </g>
    ))}
    {/* antenna + dish */}
    <path d="M 0 -34 L 0 -54" {...thin} fill="none" />
    <circle cx={0} cy={-60} r={8} fill={COLORS.yellow} {...thin} strokeWidth={5} />
    {/* hexagonal body */}
    <path d="M 0 -34 L 30 -17 L 30 17 L 0 34 L -30 17 L -30 -17 Z" fill={PAL.metal} {...thin} />
    <path d="M -30 -17 L -22 0 L -30 17" fill="none" stroke={PAL.metalDark} strokeWidth={5} />
    <circle cx={10} cy={0} r={7} fill={PAL.blueDark} stroke={COLORS.ink} strokeWidth={4} />
  </g>
);

/** mini Jupiter in the phone video (the real <Jupiter> is an absolute nested svg, so it cannot go in here) */
const MINI_BANDS = [
  { color: JUPITER.light, top: -110, bot: -76, amp: 3 },
  { color: JUPITER.orange, top: -62, bot: -46, amp: 4 },
  { color: JUPITER.orange, top: -38, bot: -8, amp: 4 },
  { color: JUPITER.rust, top: -30, bot: -16, amp: 3 },
  { color: JUPITER.light, top: 8, bot: 18, amp: 2 },
  { color: JUPITER.orange, top: 30, bot: 60, amp: 4 },
  { color: JUPITER.rust, top: 37, bot: 50, amp: 3 },
  { color: JUPITER.light, top: 70, bot: 80, amp: 2 },
  { color: JUPITER.orange, top: 88, bot: 110, amp: 3 },
];
const PLANET_AT = { x: 540, y: 700, r: 208 } as const;

const MiniJupiter: React.FC<{ t: number; opacity?: number }> = ({ t, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const s = PLANET_AT.r / 96;
  const shift = -((((t * 0.3) % 50) + 50) % 50);
  return (
    <g opacity={opacity}>
      <g clipPath="url(#phone-feed-planet)">
        <circle cx={PLANET_AT.x} cy={PLANET_AT.y} r={PLANET_AT.r} fill={JUPITER.cream} />
        <g transform={`translate(${PLANET_AT.x} ${PLANET_AT.y}) scale(${s}) translate(${shift} 0)`}>
          {MINI_BANDS.map((b, i) => (
            <path key={i} d={wavyBand(b.top, b.bot, b.amp, 25, -200, 200)} fill={b.color} />
          ))}
          <ellipse cx={40} cy={44} rx={24} ry={14} fill={JUPITER.cream} />
          <ellipse cx={40} cy={44} rx={19} ry={10.5} fill={JUPITER.spot} stroke={JUPITER.spotDark} strokeWidth={2.5} />
        </g>
      </g>
      <path
        d={`M ${PLANET_AT.x - 118} ${PLANET_AT.y - 122} A ${PLANET_AT.r - 26} ${PLANET_AT.r - 26} 0 0 1 ${PLANET_AT.x + 46} ${PLANET_AT.y - 190}`}
        fill="none"
        stroke={COLORS.glare}
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.6}
      />
      <circle cx={PLANET_AT.x} cy={PLANET_AT.y} r={PLANET_AT.r} fill="none" stroke={COLORS.ink} strokeWidth={8} />
    </g>
  );
};

// ---------- video: star sky, Jupiter / Juno, the tape look baked in ----------
const STARS = Array.from({ length: 42 }, (_, i) => ({
  x: SCREEN.x + 16 + random(`pf-star-x-${i}`) * (SCREEN.w - 32),
  y: SCREEN.y + 24 + random(`pf-star-y-${i}`) * (SCREEN.h - 90),
  r: 2 + random(`pf-star-r-${i}`) * 4,
  o: 0.5 + random(`pf-star-o-${i}`) * 0.5,
}));

const VideoLayer: React.FC<{ t: number; juno: number }> = ({ t, juno }) => (
  <g>
    <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} fill={SPACE.sky} />
    {STARS.map((s, i) => (
      <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={SPACE.star} opacity={s.o} />
    ))}
    <MiniJupiter t={t} opacity={1 - juno} />
    {juno > 0 && <Juno x={540} y={690} scale={1.5 + juno * 0.4} rot={-8} />}
    <VideoKeys t={t} opacity={1 - juno} />
    {/* the tape's own overlays, baked into the video: REC ● and the 2011 stamp, top-right so the
        app's caption block can own the top-left corner (the phone stands behind the cast) */}
    <circle cx={706} cy={316} r={9} fill={PAL.red} opacity={Math.floor(t / 15) % 2 === 0 ? 1 : 0.25} />
    <text x={724} y={326} fontFamily="'Courier New', monospace" fontSize={24} fill="#F4F6F8" letterSpacing={3}>
      REC
    </text>
    <text x={772} y={362} fontFamily="'Courier New', monospace" fontSize={22} fill="#F4F6F8" letterSpacing={2} textAnchor="end">
      NOV 21 2011
    </text>
    <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} fill="url(#phone-feed-scan)" />
  </g>
);

// ---------- the app around the video ----------
const Heart: React.FC<{ filled: boolean }> = ({ filled }) => (
  <path
    d="M 0 16 C -24 0 -32 -18 -16 -26 C -7 -30 0 -24 0 -18 C 0 -24 7 -30 16 -26 C 32 -18 24 0 0 16 Z"
    fill={filled ? PAL.red : "#FFFFFF"}
    stroke={COLORS.ink}
    strokeWidth={5}
    strokeLinejoin="round"
  />
);

/** x of the action rail: inside the screen (250–830) but left of Bulb, whose bulb hid the icons at 788 */
const RAIL_X = 700;

const Rail: React.FC<{ t: number; liked: boolean; pop: number }> = ({ t, liked, pop }) => {
  const label = (y: number, text: string) => (
    <text x={RAIL_X} y={y} fontFamily={FONTS.display} fontSize={20} fill="#FFFFFF" textAnchor="middle">
      {text}
    </text>
  );
  return (
    <g>
      {/* like */}
      <g transform={`translate(${RAIL_X} 976) scale(${1 + pop * 0.22})`}>
        <Heart filled={liked} />
      </g>
      {label(1024, liked ? "13K" : "12K")}
      {/* comment */}
      <g transform={`translate(${RAIL_X} 1074)`}>
        <path
          d="M -26 -20 L 26 -20 Q 32 -20 32 -14 L 32 6 Q 32 12 26 12 L -8 12 L -20 24 L -18 12 L -26 12 Q -32 12 -32 6 L -32 -14 Q -32 -20 -26 -20 Z"
          fill="#FFFFFF"
          stroke={COLORS.ink}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <circle cx={-14} cy={-4} r={3.5} fill={COLORS.ink} />
        <circle cx={0} cy={-4} r={3.5} fill={COLORS.ink} />
        <circle cx={14} cy={-4} r={3.5} fill={COLORS.ink} />
      </g>
      {label(1122, "2.1K")}
      {/* share */}
      <g transform={`translate(${RAIL_X} 1172)`}>
        <path d="M -24 -14 L 26 0 L -24 14 L -15 0 Z" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -15 0 L 26 0" stroke={COLORS.ink} strokeWidth={5} />
      </g>
      {label(1220, "1.4K")}
      {/* spinning disc */}
      <g transform={`rotate(${(t * 2) % 360} ${RAIL_X} 1276)`}>
        <circle cx={RAIL_X} cy={1276} r={30} fill="#1B1836" stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={RAIL_X} cy={1276} r={12} fill={PAL.red} stroke="#FFFFFF" strokeWidth={3} />
        <path d={`M ${RAIL_X + 12} 1258 L ${RAIL_X + 12} 1276`} stroke="#FFFFFF" strokeWidth={4} />
        <circle cx={RAIL_X + 12} cy={1278} r={4} fill="#FFFFFF" />
      </g>
      {/* creator avatar */}
      <g transform={`translate(${RAIL_X} 1352)`}>
        <circle r={30} fill={COLORS.yellow} stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={-9} cy={-6} r={3.5} fill={COLORS.ink} />
        <circle cx={9} cy={-6} r={3.5} fill={COLORS.ink} />
        <path d="M -10 6 Q 0 16 10 6" fill="none" stroke={COLORS.ink} strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

const FeedUi: React.FC<{ t: number; liked: boolean; pop: number }> = ({ t, liked, pop }) => {
  const prog = 0.1 + Math.min(0.55, t / 1800);
  const note = { stroke: "#FFFFFF", strokeWidth: 3.5, fill: "none", strokeLinecap: "round" as const };
  return (
    <g>
      {/* header */}
      <path d="M 280 214 L 306 228 L 280 242 Z" fill={PAL.red} stroke="#FFFFFF" strokeWidth={3} />
      <text x={318} y={244} fontFamily={FONTS.display} fontSize={30} fill="#FFFFFF">
        BLOOP
      </text>
      <text x={500} y={250} fontFamily={FONTS.display} fontSize={23} fill="#FFFFFF" opacity={0.75} textAnchor="middle">
        Following
      </text>
      <text x={662} y={250} fontFamily={FONTS.display} fontSize={25} fill="#FFFFFF" textAnchor="middle">
        For You
      </text>
      <rect x={610} y={262} width={104} height={5} rx={2.5} fill="#FFFFFF" />
      {/* caption block: the video's description, top-left right under the app header. A real feed puts
          it at the bottom-left, but there the phone stands behind Stix and his legs slice the words. */}
      <text x={274} y={312} fontFamily={FONTS.display} fontSize={30} fill="#FFFFFF">
        @space.tape
      </text>
      <text x={274} y={348} fontFamily={FONTS.display} fontSize={20} fill="#FFFFFF" opacity={0.9}>
        #jupiter2011 #keys #space
      </text>
      <g transform="translate(280 374)">
        <path d="M 0 12 L 0 -2" {...note} />
        <path d="M 0 -2 Q 10 -6 12 2" {...note} />
        <circle cx={-3} cy={12} r={5} fill="#FFFFFF" />
      </g>
      <text x={300} y={382} fontFamily={FONTS.display} fontSize={19} fill="#FFFFFF" opacity={0.9}>
        original sound - BLOOP
      </text>
      <rect x={270} y={1398} width={540} height={7} rx={3.5} fill="#FFFFFF" opacity={0.35} />
      <rect x={270} y={1398} width={540 * prog} height={7} rx={3.5} fill="#FFFFFF" />
      <Rail t={t} liked={liked} pop={pop} />
    </g>
  );
};

// ---------- cue cards (drawn outside the screen clip, in the Bulb-zoom band) ----------
const ClipIcon: React.FC<{ kind: number }> = ({ kind }) => {
  if (kind === 0) {
    // soundwave
    const hs = [18, 34, 50, 34, 18];
    return (
      <>
        {hs.map((h, i) => (
          <rect key={i} x={-34 + i * 17} y={-h / 2} width={8} height={h} rx={4} fill={COLORS.ink} />
        ))}
      </>
    );
  }
  if (kind === 1) {
    // gamer chair
    return (
      <g>
        <rect x={-22} y={-30} width={44} height={34} rx={10} fill={PAL.blue} {...thin} strokeWidth={5} />
        <rect x={-28} y={4} width={56} height={12} rx={6} fill={PAL.red} {...thin} strokeWidth={5} />
        <path d="M -20 16 L -24 30 M 20 16 L 24 30" {...thin} strokeWidth={5} fill="none" />
        <circle cx={0} cy={-14} r={5} fill={COLORS.yellow} />
      </g>
    );
  }
  // rocket
  return (
    <g>
      <path d="M 0 -32 Q 17 -14 17 8 L -17 8 Q -17 -14 0 -32 Z" fill={PAL.red} {...thin} strokeWidth={5} />
      <circle cx={0} cy={-12} r={7} fill="#FFFFFF" {...thin} strokeWidth={4} />
      <path d="M 8 8 L 20 26 L 12 26 L 8 16 Z" fill={PAL.blue} {...thin} strokeWidth={4} />
      <path d="M -8 8 L -20 26 L -12 26 L -8 16 Z" fill={PAL.blue} {...thin} strokeWidth={4} />
      <path d="M -6 8 L 0 24 L 6 8" fill={COLORS.yellow} {...thin} strokeWidth={4} />
    </g>
  );
};

const CLIPS = [
  { dx: -110, rot: -4, kind: 0 },
  { dx: 0, rot: 0, kind: 1 },
  { dx: 110, rot: 4, kind: 2 },
];

const ClipsCard: React.FC<{ t: number; cue: FeedCue }> = ({ t, cue }) => {
  const on = popIn(t, cue);
  if (on <= 0) return null;
  const merge = interpolate(t, [cue.key, cue.key + 8], [0, 1], clamp);
  return (
    <g opacity={on}>
      {CLIPS.map((c, i) => (
        <g
          key={i}
          transform={`translate(${820 + c.dx * (1 - merge)} 676) rotate(${c.rot * (1 - merge)}) scale(${1 - 0.3 * merge})`}
        >
          <rect x={-52} y={-42} width={104} height={84} rx={10} fill="#FFFFFF" {...thin} />
          <ClipIcon kind={c.kind} />
        </g>
      ))}
      {merge > 0.55 && (
        <g opacity={interpolate(merge, [0.55, 1], [0, 1], clamp)}>
          <circle cx={820} cy={676} r={20} fill={PAL.red} {...thin} strokeWidth={5} />
          <path d="M 814 666 L 830 676 L 814 686 Z" fill="#FFFFFF" />
          <g transform="translate(820 726)">
            <rect x={-54} y={-17} width={108} height={34} rx={17} fill={COLORS.ink} />
            <text x={0} y={7} fontFamily={FONTS.display} fontSize={20} fill="#FFFFFF" textAnchor="middle">
              1 VIDEO
            </text>
          </g>
        </g>
      )}
    </g>
  );
};

const RevealPill: React.FC<{ t: number; cue: FeedCue }> = ({ t, cue }) => {
  const on = popIn(t, cue);
  if (on <= 0) return null;
  const pop = interpolate(t - cue.from, [0, 4, 8], [0.5, 1.12, 1], clamp);
  return (
    <g opacity={on} transform={`translate(820 676) scale(${pop})`}>
      <rect x={-118} y={-31} width={236} height={62} rx={31} fill="#FFFFFF" {...thin} />
      <g transform="translate(-84 0)">
        <ellipse rx={16} ry={10} fill="none" stroke={COLORS.ink} strokeWidth={4} />
        <circle r={4.5} fill={COLORS.ink} />
      </g>
      <text x={12} y={9} fontFamily={FONTS.display} fontSize={26} textAnchor="middle">
        1.5M VIEWS
      </text>
    </g>
  );
};

const COMMENTS = ["CaseOh lived!!", "he's the survivor", "KEYS got Speed"];

const CommentsCard: React.FC<{ t: number; cue: FeedCue }> = ({ t, cue }) => {
  const on = popIn(t, cue);
  if (on <= 0) return null;
  return (
    <g opacity={on}>
      {COMMENTS.map((text, i) => {
        const k = t - (cue.key + i * 6);
        if (k < 0) return null;
        const pop = interpolate(k, [0, 4, 8], [0.2, 1.14, 1], clamp);
        return (
          <g key={i} transform={`translate(820 ${604 + i * 58}) scale(${pop})`}>
            <path d="M -96 24 L -110 40 L -78 24 Z" fill="#FFFFFF" stroke={COLORS.ink} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-150} y={-25} width={300} height={50} rx={25} fill="#FFFFFF" {...thin} />
            <circle cx={-118} cy={0} r={16} fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth={4} />
            <circle cx={-124} cy={-3} r={2.5} fill={COLORS.ink} />
            <circle cx={-112} cy={-3} r={2.5} fill={COLORS.ink} />
            <path d="M -124 4 Q -118 9 -112 4" fill="none" stroke={COLORS.ink} strokeWidth={2.5} strokeLinecap="round" />
            <text x={-88} y={7} fontFamily={FONTS.display} fontSize={19}>
              {text}
            </text>
          </g>
        );
      })}
    </g>
  );
};

const JunoCard: React.FC<{ t: number; cue: FeedCue }> = ({ t, cue }) => {
  const on = popIn(t, cue);
  if (on <= 0) return null;
  const pop = interpolate(t - cue.from, [0, 4, 8], [0.5, 1.1, 1], clamp);
  return (
    <g opacity={on} transform={`translate(820 676) scale(${pop})`}>
      <rect x={-160} y={-64} width={320} height={128} rx={20} fill="#FFFFFF" {...thin} />
      <Juno x={-96} y={-2} scale={0.52} />
      <text x={40} y={-6} fontFamily={FONTS.display} fontSize={30} textAnchor="middle">
        NASA JUNO
      </text>
      <text x={40} y={30} fontFamily={FONTS.display} fontSize={24} fill={PAL.red} textAnchor="middle">
        NO CREW
      </text>
    </g>
  );
};

const YearsCard: React.FC<{ t: number; cue: FeedCue }> = ({ t, cue }) => {
  const on = popIn(t, cue);
  if (on <= 0) return null;
  const pop = interpolate(t - cue.from, [0, 4, 8], [0.5, 1.1, 1], clamp);
  const p = interpolate(t, [cue.key, cue.key + 45], [0, 1], clamp);
  return (
    <g opacity={on} transform={`translate(820 672) scale(${pop})`}>
      <rect x={-170} y={-74} width={340} height={148} rx={20} fill="#FFFFFF" {...thin} />
      <text x={0} y={-38} fontFamily={FONTS.display} fontSize={32} fill={PAL.red} textAnchor="middle">
        5 YEARS
      </text>
      <path d="M -132 6 L 132 6" stroke={COLORS.ink} strokeWidth={6} strokeLinecap="round" />
      <circle cx={-132} cy={6} r={8} fill={COLORS.ink} />
      <circle cx={132} cy={6} r={8} fill={COLORS.ink} />
      <text x={-132} y={54} fontFamily={FONTS.display} fontSize={26} textAnchor="middle">
        2011
      </text>
      <text x={132} y={54} fontFamily={FONTS.display} fontSize={26} textAnchor="middle">
        2016
      </text>
      <Juno x={-132 + 264 * p} y={-24} scale={0.18} />
    </g>
  );
};

// ---------- the scene ----------
export const PhoneFeedBack: React.FC<{ t: number }> = ({ t }) => {
  const { phone: cues = [] } = React.useContext(ExtrasCuesContext);
  const last = (name: PhoneCue) => cues.filter((c) => c.cue === name && c.from <= t).pop();
  const survivor = last("survivor");
  const liked = survivor !== undefined && t >= survivor.key;
  const pop = survivor ? interpolate(t - survivor.key, [0, 4, 10], [0, 1, 0], clamp) : 0;
  const juno = last("juno");
  const junoK = juno ? interpolate(t, [juno.key, juno.key + 10], [0, 1], clamp) : 0;
  const stops = [0, 470, 900, 1250, PHONE_FEED.ground];
  const card = (c: FeedCue): React.ReactNode => {
    switch (c.cue) {
      case "reveal":
        return <RevealPill t={t} cue={c} />;
      case "clips":
        return <ClipsCard t={t} cue={c} />;
      case "survivor":
        return <CommentsCard t={t} cue={c} />;
      case "juno":
        return <JunoCard t={t} cue={c} />;
      case "years":
        return <YearsCard t={t} cue={c} />;
      default:
        return null;
    }
  };
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <clipPath id="phone-feed-screen">
          <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx={SCREEN.r} />
        </clipPath>
        <clipPath id="phone-feed-planet">
          <circle cx={PLANET_AT.x} cy={PLANET_AT.y} r={PLANET_AT.r} />
        </clipPath>
        <pattern id="phone-feed-scan" width={10} height={6} patternUnits="userSpaceOnUse">
          <rect width={10} height={2.5} fill="#000000" opacity={0.2} />
        </pattern>
      </defs>
      {PAL.wall.map((c, i) => (
        <rect key={c} x={0} y={stops[i]} width={W} height={stops[i + 1] - stops[i]} fill={c} />
      ))}
      {/* floor */}
      <rect x={0} y={PHONE_FEED.ground} width={W} height={H - PHONE_FEED.ground} fill={PAL.floor} />
      {[1600, 1700, 1820].map((y) => (
        <path key={y} d={`M 0 ${y} L ${W} ${y}`} stroke={PAL.floorLine} strokeWidth={6} />
      ))}
      <path d={`M 0 ${PHONE_FEED.ground} L ${W} ${PHONE_FEED.ground}`} {...ink} />
      {/* phone */}
      <ellipse cx={540} cy={PHONE_FEED.ground - 6} rx={340} ry={22} fill={PAL.floorLine} />
      <PhoneShell phone={PAL.phone} screen={PAL.video} />
      <g clipPath="url(#phone-feed-screen)">
        <VideoLayer t={t} juno={junoK} />
        <FeedUi t={t} liked={liked} pop={pop} />
      </g>
      {/* cue cards drawn outside the screen clip: a card can stick out over the phone's edge */}
      {cues.map((c, i) => (
        <React.Fragment key={i}>{card(c)}</React.Fragment>
      ))}
    </svg>
  );
};

export const PhoneFeedFront: React.FC = () => null;
