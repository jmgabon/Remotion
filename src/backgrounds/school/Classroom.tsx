import React from "react";
import { interpolate } from "remotion";
import { COLORS, LINE, ROUND } from "../../characters/style";
import { FONTS } from "../../fonts";
import { ExtrasCuesContext } from "../extras/SceneExtras";

// "school" scene (EP005): a classroom with a chalkboard filling the upper 2/3, and the board draws the story.
//   <SchoolBack t={frame} />  <Stix y={SCHOOL.ground} />  <Bulb y={900} />  <SchoolFront />
// Generic classroom only (a music-class board): flat brand colours, ink 12/8, no gradients.
// The board acts out script lines with "cue" (no top-level "extras" needed):
//   ban   — a red BANNED stamp slams onto the board on the line's key word (e.g. "BANNED") and stays
//   kid   — a chalk phone playing the "6 7" kid (both palms up, motion arrows) replaces the lyric bar
//   tall  — a height chart whose 6'7" line is where the kid's head is, plus a basketball
//   news  — a chalk newspaper: the PM with both palms up, speech bubble "6-7", "PM CAUGHT" (wide shot only)
//   grave — a tombstone "R.I.P. 67" replaces the chart
//   cross — one red X across the circled 67 of the base board (no new drawing)
// A new drawing in the same band wipes the old one out (chalk eraser) over 7 frames.
//
// Layout rule, measured on the EP005 cameras (same maths as Episode.tsx makePlan: focus()/creep()) and on the
// rendered stills — never on estimated crops (EP004 put a gag where the camera does not look):
//   Stix frame-0 / line-1 shot (the hook `close` at 1.6x, view x 2–677, y 298–1498): Stix's head is scene
//     x 190–490, y 686–986; his raised sixSeven palms sweep scene x 59–211 and 469–623, y 832–1064 (that is the
//     worst case of the ±17° bob); the hook card covers scene y < 714 and the captions scene y > 1030. The board
//     that shot leaves free is the strip left of his head — x 78–190, y 620–830 — so the BANNED stamp lives
//     at (136, 668), i.e. y 635–701: above the head's left burst rays, which sweep y 735–795 in that strip and
//     cut through the word when the stamp sits lower (v1 did exactly that). Everything he holds still hides a
//     stamp drawn in the column right of his head.
//   Stix `close` (1.8x → 1.83x after the creep, view x 40–640, y 391–1458): the same strip is in frame (Z_BAN),
//     plus the column Z1 (x 486–626, y 690–1020) right of his head, whose readable part stops at y 830 (palm).
//     The base board (circled 67, the line-8 red cross, 6 + 7 = ?) lives in Z1; frame 0 shows it.
//   Bulb zoom (`zoom`, 2.25x → 2.52x, view x 600–1080, y 555–1408): the band above Bulb is Z2
//     (x 640–1010, y 606–786) — that is where every story drawing goes. Bulb's glass top is y 838.
//   Wide shot: the whole board is in frame; Z3 (x 236–524, y 470–676) sits above Stix's head, under the hook card.
// Keep new drawings inside those boxes and check on a real render, not on estimated crops.

export const SCHOOL = {
  /** y where characters stand (same as Earth / shop-app, so cast spots and camera framing match) */
  ground: 1520,
} as const;

export const SCHOOL_CUES = ["ban", "kid", "tall", "news", "grave", "cross"] as const;
export type SchoolCue = (typeof SCHOOL_CUES)[number];
/** `key` = frame of the line's key word: the drawing lands there. */
export type BoardCue = { cue: SchoolCue; from: number; to: number; key: number };

const W = 1080;
const H = 1920;
const ink = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };
const thin = { stroke: COLORS.ink, strokeWidth: LINE.detail, ...ROUND };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const PAL = {
  wall: "#CFE2F0", // pale classroom blue
  wallStripe: "#C2D9EB",
  floor: "#C89B6A",
  floorLine: "#A97C4E",
  board: "#2F5B4E", // chalkboard green
  boardEdge: "#274A40",
  frame: "#B0763F", // wood
  frameDark: "#8A5A2D",
  chalk: "#F3F7F4",
  yellow: "#FFD23F",
  red: "#FF5A5F",
  blue: "#8EC9FF",
} as const;

/** wood frame + chalk surface + the tray under it */
const BOARD = { x: 46, y: 172, w: 988, h: 966, r: 16 };
const SURF = { x: 78, y: 204, w: 924, h: 902 };

/** chalk boxes: see the layout rule above — Z_BAN = the stamp strip left of Stix, Z1 = the column right of his head, Z2 = the band above Bulb */
const Z_BAN = { x: 136, y: 668 }; // centre of the BANNED stamp: above the panic burst rays, left of Stix's head
const Z1 = { x: 486, y: 690, w: 140, h: 330 };
const Z1_CX = Z1.x + Z1.w / 2; // 556: the middle of the base board / stamp column
const Z2 = { x: 640, y: 606, w: 370, h: 180 };

const chalkLine = (width = 6, opacity = 0.9) => ({ stroke: PAL.chalk, strokeWidth: width, opacity, ...ROUND });

/** chalk handwriting: the display font, slightly translucent like chalk on a board */
const Chalk: React.FC<{
  x: number;
  y: number;
  size: number;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  rot?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({ x, y, size, fill = PAL.chalk, anchor = "middle", rot = 0, opacity = 0.95, children }) => (
  <text
    x={x}
    y={y}
    fontFamily={FONTS.display}
    fontSize={size}
    fill={fill}
    textAnchor={anchor}
    opacity={opacity}
    transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
    style={{ letterSpacing: 1 }}
  >
    {children}
  </text>
);

// ---------- the base board (drawn on frame 0: the video never opens on an empty board) ----------
// Stix close-up column: a music staff bar with 67 circled on it, and 6 + 7 = ? under it.
// Z1 stops at ~y 810: Stix's raised right palm sweeps scene x 469–623 from y 832 down, so everything that must
// stay readable in his close-up lives above y 830 (the BANNED stamp moved out of this column into Z_BAN).
const BaseBoard: React.FC<{ t: number; crossAt?: number }> = ({ t, crossAt }) => {
  // the staff runs off to the left behind Stix's head, so it reads as one long sheet of music
  const x1 = Z1.x - 168;
  const x2 = Z1.x + Z1.w - 8;
  const staff = [0, 18, 36, 54, 72].map((d) => Z1.y + d);
  const cy = Z1.y + 36; // 726: the circled 67 sits on the middle line of the staff
  const r = 34;
  const k = crossAt === undefined ? -1 : t - crossAt;
  const p1 = Math.min(1, Math.max(0, k / 4));
  const p2 = Math.min(1, Math.max(0, (k - 3) / 4));
  return (
    <g>
      {staff.map((y) => (
        <line key={y} x1={x1} y1={y} x2={x2} y2={y} {...chalkLine(5, 0.5)} />
      ))}
      {/* the note that is not a note: 67, circled, like it was marked on the sheet */}
      <circle cx={Z1_CX} cy={cy} r={r} fill="none" {...chalkLine(7)} />
      <Chalk x={Z1_CX} y={cy + 14} size={40}>
        67
      </Chalk>
      <Chalk x={Z1_CX} y={Z1.y + 106} size={26} opacity={0.85}>
        6 + 7 = ?
      </Chalk>
      {/* line 8 punch: one red stroke through the circled 67, then the second one */}
      {k >= 0 && (
        <g {...chalkLine(11)} stroke={PAL.red}>
          <line x1={Z1_CX - r} y1={cy - r} x2={Z1_CX - r + 2 * r * p1} y2={cy - r + 2 * r * p1} />
          {k >= 3 && (
            <line x1={Z1_CX + r} y1={cy - r} x2={Z1_CX + r - 2 * r * p2} y2={cy - r + 2 * r * p2} />
          )}
        </g>
      )}
    </g>
  );
};

/** dust puffs around a slam (the stamp landing) */
const Puffs: React.FC<{ at: { x: number; y: number }; k: number; spread?: number }> = ({ at, k, spread = 1 }) => {
  const fade = interpolate(k, [0, 2, 14], [0, 1, 0], clamp);
  if (fade <= 0) return null;
  const spots = [
    { dx: -72, dy: -34, r: 13 },
    { dx: 70, dy: -30, r: 11 },
    { dx: -78, dy: 22, r: 10 },
    { dx: 74, dy: 26, r: 12 },
    { dx: 0, dy: -52, r: 9 },
  ];
  return (
    <g opacity={fade * 0.9}>
      {spots.map((s) => (
        <circle key={s.dx} cx={at.x + s.dx * spread} cy={at.y + s.dy * spread} r={s.r + k * 1.6} fill="none" {...chalkLine(4, 0.8)} />
      ))}
    </g>
  );
};

/** the red BANNED stamp: slams in on the key word and stays on the board for the rest of the video */
const Stamp: React.FC<{ k: number }> = ({ k }) => {
  if (k < 0) return null;
  const s = interpolate(k, [0, 3, 7], [1.9, 0.92, 1], clamp);
  // Z_BAN: left of his head, above the fist that slams it — the one board spot his close-up leaves free, so the stamp
  // is readable at frame 0 with his arms already up (100x58 + rotate(-5) spans x 84-188, y 635-701: 33 px above the
  // head's left burst rays, which sweep y 735-795 here and cut through the word when the stamp sits lower, and clear of
  // the music staff, which starts at x 318)
  return (
    <g>
      <g transform={`translate(${Z_BAN.x} ${Z_BAN.y}) rotate(-5) scale(${s})`}>
        <rect x={-50} y={-29} width={100} height={58} rx={10} fill="none" stroke={PAL.red} strokeWidth={8} opacity={0.95} />
        <Chalk x={0} y={8} size={22} fill={PAL.red}>
          BANNED
        </Chalk>
      </g>
      <Puffs at={Z_BAN} k={k} spread={0.5} />
    </g>
  );
};

// ---------- Z2: the band above Bulb, where every drawing of the story is chalked ----------
// The base lyric bar (frame 0): one line of a song, the only line with 6-7 in it.
const LyricBar: React.FC = () => (
  <g>
    {[620, 642, 664, 686, 708].map((y) => (
      <line key={y} x1={660} y1={y} x2={980} y2={y} {...chalkLine(5, 0.5)} />
    ))}
    {/* one single note */}
    <ellipse cx={818} cy={686} rx={15} ry={11} fill={PAL.chalk} opacity={0.95} transform="rotate(-18 818 686)" />
    <line x1={831} y1={682} x2={831} y2={634} {...chalkLine(6)} />
    <path d="M 831 634 q 26 10 14 32" fill="none" {...chalkLine(6)} />
    <Chalk x={816} y={774} size={54} fill={PAL.yellow}>
      6-7
    </Chalk>
  </g>
);

// "kid": a chalk phone playing the meme — the kid inside has both palms up, arrows show the bob.
const KidPhone: React.FC = () => (
  <g>
    <rect x={648} y={610} width={144} height={176} rx={24} fill="none" {...chalkLine(7)} />
    <rect x={692} y={614} width={56} height={9} rx={4} fill={PAL.chalk} opacity={0.65} />
    <path d="M 762 628 l 0 20 l 16 -10 z" fill={PAL.chalk} opacity={0.65} />
    {/* the kid */}
    <circle cx={720} cy={660} r={16} fill="none" {...chalkLine(6)} />
    <line x1={720} y1={676} x2={720} y2={722} {...chalkLine(6)} />
    <line x1={720} y1={722} x2={706} y2={752} {...chalkLine(6)} />
    <line x1={720} y1={722} x2={734} y2={752} {...chalkLine(6)} />
    <line x1={720} y1={686} x2={694} y2={672} {...chalkLine(6)} />
    <line x1={720} y1={686} x2={746} y2={672} {...chalkLine(6)} />
    <circle cx={690} cy={671} r={6} fill={PAL.chalk} />
    <circle cx={750} cy={671} r={6} fill={PAL.chalk} />
    {/* the bob: one arrow up, one arrow down */}
    <path d="M 806 676 q 26 -20 52 -4" fill="none" {...chalkLine(5, 0.8)} />
    <path d="M 856 660 l 12 10 l -14 6" fill="none" {...chalkLine(5, 0.8)} />
    <path d="M 806 712 q 26 20 52 4" fill="none" {...chalkLine(5, 0.8)} />
    <path d="M 856 728 l 12 -10 l -14 -6" fill="none" {...chalkLine(5, 0.8)} />
    <Chalk x={944} y={708} size={62} fill={PAL.yellow}>
      67
    </Chalk>
  </g>
);

// "tall": a height chart — the kid's head lands exactly on the 6'7" mark (plus a basketball).
const HeightChart: React.FC = () => (
  <g>
    <line x1={664} y1={610} x2={664} y2={786} {...chalkLine(6, 0.85)} />
    <line x1={664} y1={646} x2={884} y2={646} {...chalkLine(6, 0.8)} />
    <Chalk x={928} y={662} size={44} fill={PAL.yellow}>
      6'7"
    </Chalk>
    <line x1={664} y1={694} x2={716} y2={694} {...chalkLine(4, 0.7)} />
    <Chalk x={726} y={704} size={26} anchor="start" opacity={0.8}>
      6'6"
    </Chalk>
    <line x1={664} y1={742} x2={716} y2={742} {...chalkLine(4, 0.7)} />
    <Chalk x={726} y={752} size={26} anchor="start" opacity={0.8}>
      6'4"
    </Chalk>
    {/* the kid measured against it: head top on the 6'7" line */}
    <circle cx={820} cy={668} r={22} fill="none" {...chalkLine(6)} />
    <line x1={820} y1={690} x2={820} y2={742} {...chalkLine(6)} />
    <line x1={820} y1={742} x2={802} y2={786} {...chalkLine(6)} />
    <line x1={820} y1={742} x2={838} y2={786} {...chalkLine(6)} />
    <line x1={820} y1={704} x2={794} y2={726} {...chalkLine(6)} />
    <line x1={820} y1={704} x2={846} y2={726} {...chalkLine(6)} />
    <circle cx={946} cy={758} r={30} fill="none" {...chalkLine(6)} stroke={PAL.yellow} />
    <path d="M 916 758 h 60 M 946 728 v 60" {...chalkLine(4, 0.75)} stroke={PAL.yellow} />
  </g>
);

// "grave": the joke dies — a chalk tombstone.
const Tombstone: React.FC = () => (
  <g>
    <path d="M 700 786 L 700 702 Q 700 632 770 632 Q 840 632 840 702 L 840 786 Z" fill="none" {...chalkLine(8)} />
    <Chalk x={770} y={692} size={34} opacity={0.9}>
      R.I.P.
    </Chalk>
    <Chalk x={770} y={748} size={54} fill={PAL.yellow}>
      67
    </Chalk>
    <Chalk x={770} y={774} size={20} opacity={0.8}>
      2024-26
    </Chalk>
    {/* grass + one flower */}
    <path d="M 666 786 q 10 -20 20 0 M 684 786 q 8 -15 16 0" fill="none" {...chalkLine(4, 0.75)} />
    <line x1={884} y1={786} x2={884} y2={754} {...chalkLine(4, 0.75)} />
    <circle cx={884} cy={748} r={10} fill="none" {...chalkLine(4, 0.85)} stroke={PAL.yellow} />
  </g>
);

/** the eraser swipe while a new drawing replaces the old one (k = frames since the new key word) */
const Eraser: React.FC<{ k: number }> = ({ k }) => {
  const p = interpolate(k, [0, 8], [0, 1], clamp);
  if (k < 0 || k > 10) return null;
  const x = Z2.x - 60 + p * (Z2.w + 120);
  return (
    <g opacity={Math.sin(Math.min(1, p) * Math.PI) * 0.55}>
      <rect x={x - 46} y={Z2.y - 6} width={92} height={Z2.h + 12} rx={14} fill="#FFFFFF" opacity={0.18} />
      <rect x={x - 40} y={Z2.y - 2} width={80} height={Z2.h + 4} rx={10} fill="none" {...chalkLine(4, 0.9)} />
    </g>
  );
};

// ---------- Z3: above Stix's head, wide shot only ----------
const Newspaper: React.FC = () => (
  <g>
    <rect x={240} y={476} width={280} height={196} rx={12} fill="none" {...chalkLine(7)} />
    <Chalk x={380} y={512} size={30}>
      THE DAILY
    </Chalk>
    <line x1={258} y1={526} x2={502} y2={526} {...chalkLine(5, 0.75)} />
    {/* photo: the PM, both palms up */}
    <rect x={258} y={540} width={116} height={76} rx={6} fill="none" {...chalkLine(4, 0.5)} />
    <circle cx={316} cy={562} r={12} fill="none" {...chalkLine(5)} />
    <line x1={316} y1={574} x2={316} y2={600} {...chalkLine(5)} />
    <line x1={316} y1={580} x2={296} y2={566} {...chalkLine(5)} />
    <line x1={316} y1={580} x2={336} y2={566} {...chalkLine(5)} />
    <line x1={316} y1={600} x2={304} y2={614} {...chalkLine(5)} />
    <line x1={316} y1={600} x2={328} y2={614} {...chalkLine(5)} />
    {/* speech bubble */}
    <path
      d="M 392 546 h 100 a 8 8 0 0 1 8 8 v 32 a 8 8 0 0 1 -8 8 h -70 l -14 14 v -14 h -16 a 8 8 0 0 1 -8 -8 v -32 a 8 8 0 0 1 8 -8 z"
      fill="none"
      {...chalkLine(5, 0.85)}
    />
    <Chalk x={446} y={576} size={30}>
      6-7
    </Chalk>
    <Chalk x={380} y={656} size={28} fill={PAL.yellow}>
      PM CAUGHT
    </Chalk>
  </g>
);

// ---------- the scene ----------
const WALL_H = SCHOOL.ground;
const TRAY = { x: 92, y: 1106, w: 896, h: 30 };

export const SchoolBack: React.FC<{ t: number }> = ({ t }) => {
  const cues = React.useContext(ExtrasCuesContext).board ?? [];
  const keyAt = (cue: SchoolCue) => cues.find((c) => c.cue === cue)?.key;
  const ban = keyAt("ban");
  const news = keyAt("news");
  // the drawings in the Z2 band, oldest first: the base lyric bar is there on frame 0
  const band = [
    { id: "lyric", key: -1000 },
    ...(keyAt("kid") !== undefined ? [{ id: "kid", key: keyAt("kid") as number }] : []),
    ...(keyAt("tall") !== undefined ? [{ id: "tall", key: keyAt("tall") as number }] : []),
    ...(keyAt("grave") !== undefined ? [{ id: "grave", key: keyAt("grave") as number }] : []),
  ].sort((a, b) => a.key - b.key);
  const newsIn = news === undefined ? 0 : interpolate(t, [news, news + 6], [0, 1], clamp);

  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {/* wall + floor */}
      <rect x={0} y={0} width={W} height={WALL_H} fill={PAL.wall} />
      <rect x={0} y={WALL_H - 120} width={W} height={120} fill={PAL.wallStripe} />
      <rect x={0} y={WALL_H} width={W} height={H - WALL_H} fill={PAL.floor} />
      {[1590, 1670, 1764, 1868].map((y) => (
        <line key={y} x1={0} y1={y} x2={W} y2={y} stroke={PAL.floorLine} strokeWidth={6} opacity={0.55} />
      ))}
      <path d={`M 0 ${WALL_H} L ${W} ${WALL_H}`} {...ink} />
      {/* the board: wood frame, chalk surface, tray with chalk and one eraser */}
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h} rx={BOARD.r} fill={PAL.frame} {...ink} />
      <rect x={SURF.x} y={SURF.y} width={SURF.w} height={SURF.h} rx={6} fill={PAL.board} stroke={PAL.boardEdge} strokeWidth={6} />
      <rect x={TRAY.x} y={TRAY.y} width={TRAY.w} height={TRAY.h} rx={8} fill={PAL.frameDark} {...thin} />
      {[210, 258, 306].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={TRAY.y - 12}
          width={44}
          height={14}
          rx={7}
          fill={i === 1 ? COLORS.yellow : i === 2 ? PAL.blue : PAL.chalk}
          {...thin}
          strokeWidth={5}
        />
      ))}
      <g transform={`translate(${TRAY.x + 704} ${TRAY.y - 13})`}>
        <rect x={0} y={0} width={84} height={27} rx={8} fill="#6B7A88" {...thin} strokeWidth={5} />
        <rect x={0} y={0} width={84} height={12} rx={6} fill="#8FA0AE" />
      </g>
      {/* board title: above the close-up's view, so the wide shot gets the flavour */}
      <Chalk x={150} y={306} size={58} anchor="start" opacity={0.9}>
        MUSIC
      </Chalk>
      <line x1={152} y1={326} x2={330} y2={326} {...chalkLine(6, 0.7)} />
      {/* what is chalked on it */}
      <BaseBoard t={t} crossAt={keyAt("cross")} />
      {ban !== undefined && <Stamp k={t - ban} />}
      {band.map((it, i) => {
        const next = band[i + 1]?.key;
        const op = Math.min(
          interpolate(t, [it.key, it.key + 5], [0, 1], clamp),
          next === undefined ? 1 : interpolate(t, [next, next + 7], [1, 0], clamp),
        );
        if (op <= 0.01) return null;
        return (
          <g key={it.id} opacity={op}>
            {it.id === "lyric" ? <LyricBar /> : it.id === "kid" ? <KidPhone /> : it.id === "tall" ? <HeightChart /> : <Tombstone />}
          </g>
        );
      })}
      {band.slice(1).map((it) => (
        <Eraser key={`erase-${it.id}`} k={t - it.key} />
      ))}
      {newsIn > 0 && (
        <g opacity={newsIn}>
          <Newspaper />
        </g>
      )}
    </svg>
  );
};

export const SchoolFront: React.FC = () => null;
