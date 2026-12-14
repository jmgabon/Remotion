import React from "react";
import { interpolate } from "remotion";
import { COLORS, ROUND } from "../../characters/style";
import { FONTS } from "../../fonts";
import { ExtrasCuesContext } from "../extras/SceneExtras";

// "court-night" scene (EP007): our own flat night basketball court, a small town behind it and one
// house having a party. No Roblox look: generic stick dancers, flat colours, ink outlines.
//
// Layout, measured on the same camera maths as the other scenes (EP005 / EP006 notes) and checked on
// real stills in out/preview/ep007:
//   Stix `close` (view x 2–677, y 298–1498): his head is x 190–490, y 686–986. The party window
//     (x 46–276, y 960–1158) sits left of his torso, below his head: fully readable on frame 0 and
//     clear of the hook card (ends ~y 490). The dribbled ball starts at the top of its bounce
//     (x ~509, y 561) in his hand, then falls into rhythm beside his face.
//   Bulb `zoom` (2.25x → 2.52x, view ~x 600–1080, y 555–1408): his glass top is y ~838. The credit
//     card lives at x 645–975, y 670–800 — above his glass, inside the zoom — and the hoop's rim
//     (y 564) / net (to y 630) clears the card. Music notes leave the party window, arc behind Stix
//     and rise between him and the hoop (x 240–760, y 1020→470), never touching the backboard.
//   Wide: the whole court, town, party house and hoop read; nothing important sits under the caption
//     band (y 1170–1370).
//   Bulb `close` (line 9 "Not you."): `fit` pushes the ×1.7 close-up only until Stix's `STIX_REACH` box is fully
//     out of shot; the credit card stays at the top of frame (x 105–950, y 175–500 in the v6 still). But that box
//     covers his body, not his head extras: the `confused` "?" swings out past it with his head tilt, so its tip
//     could poke back in at the left edge. EP007 line 9 uses `react: "angry"` for that reason — checked on the v6
//     stills at 14.87 / 15.67 / 16.67 / 17.17 s: no glyph at the left edge, only town windows. Any future tight
//     Bulb close-up while Stix is `confused` needs the same look.
// Cues (script line `"cue"`): party / credit / remix / flash — see COURT_CUES.

export const COURT = {
  /** y where characters stand (same as Earth / school / shop-app, so cast spots and camera framing match) */
  ground: 1520,
} as const;

export const COURT_CUES = ["party", "credit", "remix", "flash"] as const;
export type CourtCue = (typeof COURT_CUES)[number];
/** `key` = frame of the line's key word: the moment lands there. */
export type CourtMoment = { cue: CourtCue; from: number; to: number; key: number };

const W = 1080;
const H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const PAL = {
  sky: ["#0F1733", "#151F43", "#1B2854", "#223264"],
  star: "#FFF3B0",
  moon: "#FFF1B8",
  moonShade: "#E6D18A",
  house: "#242C4D",
  houseDark: "#1A2140",
  roof: "#1B2344",
  roofEdge: "#11172F",
  windowDark: "#2A3358",
  windowWarm: "#C98A3E",
  windowDim: "#8A6438",
  fence: "#2B3354",
  fenceRail: "#3A4468",
  court: "#3A3F55",
  courtPaint: "#464C68",
  courtLine: "#E9EDF5",
  pole: "#5B6278",
  backboard: "#E8EDF5",
  rim: "#E8553A",
  card: "#FFF9E8",
  cardEdge: "#F0DFB8",
} as const;

const PARTY_COLORS = ["#FFD23F", "#FF9F45", "#8EC9FF", "#FF5A5F"] as const;

const STARS = [
  { x: 62, y: 118, r: 3 },
  { x: 148, y: 206, r: 2 },
  { x: 232, y: 92, r: 4 },
  { x: 318, y: 164, r: 2 },
  { x: 396, y: 58, r: 3 },
  { x: 472, y: 238, r: 2 },
  { x: 548, y: 122, r: 4 },
  { x: 626, y: 196, r: 2 },
  { x: 704, y: 76, r: 3 },
  { x: 792, y: 150, r: 2 },
  { x: 864, y: 62, r: 3 },
  { x: 1012, y: 120, r: 4 },
  { x: 1046, y: 260, r: 2 },
  { x: 96, y: 330, r: 2 },
  { x: 206, y: 392, r: 3 },
  { x: 338, y: 326, r: 2 },
  { x: 452, y: 420, r: 3 },
  { x: 586, y: 360, r: 2 },
  { x: 722, y: 430, r: 3 },
  { x: 950, y: 352, r: 2 },
  { x: 1018, y: 470, r: 3 },
  { x: 126, y: 512, r: 3 },
  { x: 288, y: 548, r: 2 },
  { x: 664, y: 528, r: 2 },
  { x: 834, y: 556, r: 3 },
] as const;

// ---------- sky ----------

const Sky: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {PAL.sky.map((c, i) => (
      <rect key={c} x={0} y={(H / 4) * i} width={W} height={H / 4} fill={c} />
    ))}
    {/* horizon glow behind the town */}
    <rect x={0} y={980} width={W} height={540} fill="#2C3A6E" opacity={0.55} />
    {STARS.map((s, i) => (
      <circle
        key={`${s.x}-${s.y}`}
        cx={s.x}
        cy={s.y}
        r={s.r}
        fill={PAL.star}
        opacity={0.45 + 0.45 * Math.abs(Math.sin(t / 26 + i * 1.7))}
      />
    ))}
    {/* crescent moon: pale disc + a sky-coloured disc cutting the right side */}
    <circle cx={892} cy={236} r={74} fill={PAL.moon} />
    <circle cx={926} cy={212} r={64} fill={PAL.sky[0]} />
    <circle cx={866} cy={258} r={10} fill={PAL.moonShade} opacity={0.8} />
    <circle cx={852} cy={220} r={7} fill={PAL.moonShade} opacity={0.7} />
  </g>
);

// ---------- town ----------

const TownWindow: React.FC<{ x: number; y: number; w: number; h: number; fill?: string }> = ({
  x,
  y,
  w,
  h,
  fill = PAL.windowDark,
}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={5} fill={fill} stroke={PAL.roofEdge} strokeWidth={5} />
    <g stroke={PAL.roofEdge} strokeWidth={5}>
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} />
    </g>
  </g>
);

const House: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  roof: string;
  windows: React.ReactNode;
  door?: { x: number; w: number };
  chimney?: boolean;
}> = ({ x, y, w, h, roof, windows, door, chimney }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={PAL.house} stroke={PAL.roofEdge} strokeWidth={6} />
    <polygon points={roof} fill={PAL.roof} stroke={PAL.roofEdge} strokeWidth={6} strokeLinejoin="round" />
    {chimney && <rect x={x + w * 0.68} y={y - 74} width={30} height={76} fill={PAL.houseDark} stroke={PAL.roofEdge} strokeWidth={5} />}
    {windows}
    {door && <rect x={door.x} y={y + h - 154} width={door.w} height={154} rx={5} fill={PAL.houseDark} stroke={PAL.roofEdge} strokeWidth={5} />}
  </g>
);

const Dancer: React.FC<{ x: number; floor: number; phase: number; t: number }> = ({ x, floor, phase, t }) => {
  const bob = Math.sin(t * 0.32 + phase);
  const arm = Math.sin(t * 0.32 + phase + 1.2);
  return (
    <g stroke="#2A1C0C" strokeWidth={5} fill="none" {...ROUND}>
      <circle cx={x} cy={floor - 58 + bob * 2} r={9} fill="#2A1C0C" stroke="none" />
      <line x1={x} y1={floor - 49 + bob * 2} x2={x} y2={floor - 24 + bob * 2} />
      <line x1={x} y1={floor - 24 + bob * 2} x2={x - 12} y2={floor} />
      <line x1={x} y1={floor - 24 + bob * 2} x2={x + 12} y2={floor} />
      <line x1={x} y1={floor - 44 + bob * 2} x2={x - 19} y2={floor - 72 - arm * 5} />
      <line x1={x} y1={floor - 44 + bob * 2} x2={x + 19} y2={floor - 72 + arm * 5} />
    </g>
  );
};

// Bigger than a normal town window: it is the only "party" the hook shows, so it has to read at a glance.
// The dancers stand on the crossbar (the upper pane) because the caption band crosses the lower pane on
// the frame-0 close-up — their silhouettes stay visible above the words.
const PARTY_WIN = { x: 46, y: 940, w: 230, h: 198 } as const;
const PARTY_FLOOR = PARTY_WIN.y + PARTY_WIN.h / 2;

const PartyWindow: React.FC<{ party: number; flash: number; t: number }> = ({ party, flash, t }) => {
  const on = party > 0.02;
  const color = PARTY_COLORS[Math.floor(t / 7) % PARTY_COLORS.length];
  const flicker = on ? 0.86 + 0.14 * Math.sin(t * 0.9) : 1;
  const fill = flash > 0.55 ? "#FFF8D6" : on ? color : PAL.windowDim;
  const lights = Array.from({ length: 7 }, (_, i) => PARTY_WIN.x + 14 + i * ((PARTY_WIN.w - 28) / 6));
  const floor = PARTY_FLOOR;
  return (
    <g>
      {/* glow behind the frame, so the house reads as lit from inside */}
      <rect
        x={PARTY_WIN.x - 16}
        y={PARTY_WIN.y - 20}
        width={PARTY_WIN.w + 32}
        height={PARTY_WIN.h + 38}
        rx={20}
        fill={on ? color : PAL.windowWarm}
        opacity={0.1 + party * 0.16 + flash * 0.12 * flicker}
      />
      <rect
        x={PARTY_WIN.x}
        y={PARTY_WIN.y}
        width={PARTY_WIN.w}
        height={PARTY_WIN.h}
        rx={8}
        fill={fill}
        opacity={on ? flicker : 0.9}
        stroke={PAL.roofEdge}
        strokeWidth={7}
      />
      {on && (
        <g opacity={Math.min(1, party)}>
          <Dancer x={PARTY_WIN.x + 36} floor={floor} phase={0} t={t} />
          <Dancer x={PARTY_WIN.x + PARTY_WIN.w / 2} floor={floor} phase={2.1} t={t} />
          <Dancer x={PARTY_WIN.x + PARTY_WIN.w - 36} floor={floor} phase={4.2} t={t} />
        </g>
      )}
      {/* window frame + crossbars over the dancers */}
      <g stroke={PAL.roofEdge} strokeWidth={6}>
        <line x1={PARTY_WIN.x + PARTY_WIN.w / 2} y1={PARTY_WIN.y} x2={PARTY_WIN.x + PARTY_WIN.w / 2} y2={PARTY_WIN.y + PARTY_WIN.h} />
        <line x1={PARTY_WIN.x} y1={PARTY_WIN.y + PARTY_WIN.h / 2} x2={PARTY_WIN.x + PARTY_WIN.w} y2={PARTY_WIN.y + PARTY_WIN.h / 2} />
      </g>
      {/* fairy lights along the top of the frame */}
      {lights.map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={PARTY_WIN.y - 12}
          r={5.5}
          fill={on ? PARTY_COLORS[(i + Math.floor(t / 8)) % PARTY_COLORS.length] : "#6A5638"}
          opacity={on ? 1 : 0.7}
        />
      ))}
    </g>
  );
};

const Town: React.FC<{ party: number; flash: number; t: number }> = ({ party, flash, t }) => (
  <g>
    {/* back row, right to left */}
    <House
      x={790}
      y={884}
      w={262}
      h={636}
      roof="776,894 921,760 1066,894"
      chimney
      windows={
        <>
          <TownWindow x={818} y={944} w={58} h={68} />
          <TownWindow x={900} y={944} w={58} h={68} />
          <TownWindow x={982} y={944} w={52} h={68} />
          <TownWindow x={818} y={1050} w={58} h={68} fill="#3C3350" />
          <TownWindow x={900} y={1050} w={58} h={68} />
        </>
      }
    />
    <House
      x={548}
      y={800}
      w={212}
      h={720}
      roof="534,810 654,690 774,810"
      windows={
        <>
          <TownWindow x={580} y={858} w={64} h={78} fill="#38557F" />
          <TownWindow x={670} y={858} w={64} h={78} />
          <TownWindow x={580} y={980} w={64} h={78} fill="#4A3C5E" />
          <TownWindow x={670} y={980} w={64} h={78} fill="#38557F" />
        </>
      }
    />
    <House
      x={328}
      y={862}
      w={194}
      h={658}
      roof="314,872 425,746 536,872"
      chimney
      windows={
        <>
          <TownWindow x={356} y={920} w={60} h={72} fill="#3C3350" />
          <TownWindow x={438} y={920} w={60} h={72} />
          <TownWindow x={356} y={1030} w={60} h={72} />
        </>
      }
    />
    {/* the party house, left: its window is the one free strip beside Stix's head on a close-up */}
    <House
      x={10}
      y={700}
      w={300}
      h={820}
      roof="-6,712 160,548 326,712"
      chimney
      door={{ x: 214, w: 54 }}
      windows={
        <>
          <PartyWindow party={party} flash={flash} t={t} />
          <TownWindow x={196} y={762} w={62} h={74} />
          <TownWindow x={60} y={762} w={62} h={74} fill="#38557F" />
        </>
      }
    />
  </g>
);

// ---------- court ----------

const Fence: React.FC = () => (
  <g>
    <rect x={0} y={1292} width={W} height={228} fill={PAL.fence} opacity={0.6} />
    {Array.from({ length: 31 }, (_, i) => 36 * i).map((x) => (
      <path key={x} d={`M ${x - 40} 1296 L ${x + 4} 1516 M ${x + 4} 1296 L ${x - 40} 1516`} stroke={PAL.fenceRail} strokeWidth={3} opacity={0.28} />
    ))}
    {Array.from({ length: 16 }, (_, i) => 72 * i).map((x) => (
      <rect key={x} x={x - 5} y={1266} width={10} height={254} fill={PAL.fenceRail} />
    ))}
    <line x1={0} y1={1292} x2={W} y2={1292} stroke={PAL.fenceRail} strokeWidth={9} />
    <line x1={0} y1={1412} x2={W} y2={1412} stroke={PAL.fenceRail} strokeWidth={6} opacity={0.8} />
  </g>
);

const CourtSurface: React.FC<{ t: number }> = () => (
  <g>
    <rect x={0} y={1500} width={W} height={H - 1500} fill={PAL.court} />
    <line x1={0} y1={1514} x2={W} y2={1514} stroke={PAL.courtLine} strokeWidth={7} opacity={0.7} />
    {/* painted key, widening towards the camera */}
    <polygon
      points="338,1514 742,1514 806,1920 274,1920"
      fill={PAL.courtPaint}
      stroke={PAL.courtLine}
      strokeWidth={6}
      opacity={0.95}
    />
    <path d="M 370 1514 A 170 170 0 0 0 710 1514" fill="none" stroke={PAL.courtLine} strokeWidth={7} opacity={0.8} />
    <circle cx={540} cy={1750} r={128} fill="none" stroke={PAL.courtLine} strokeWidth={7} opacity={0.55} />
    <circle cx={540} cy={1750} r={9} fill={PAL.courtLine} opacity={0.55} />
    {/* soft perspective marks: enough to read as a court, not a grid */}
    {[1648, 1772, 1896].map((y) => (
      <line key={y} x1={0} y1={y} x2={W} y2={y} stroke={PAL.courtLine} strokeWidth={4} opacity={0.14} />
    ))}
    <path d="M 112 1660 l 34 18 l -10 26 l 38 12" fill="none" stroke="#2B3044" strokeWidth={5} opacity={0.55} />
    <path d="M 842 1834 l 44 -20 l 16 24" fill="none" stroke="#2B3044" strokeWidth={5} opacity={0.55} />
    <ellipse cx={960} cy={1512} rx={88} ry={12} fill="#20243A" opacity={0.3} />
  </g>
);

const Hoop: React.FC = () => (
  <g>
    <rect x={1022} y={400} width={18} height={1108} fill={PAL.pole} stroke={PAL.roofEdge} strokeWidth={6} />
    <rect x={922} y={480} width={110} height={18} fill={PAL.pole} stroke={PAL.roofEdge} strokeWidth={6} />
    <rect x={872} y={404} width={158} height={150} rx={10} fill={PAL.backboard} stroke={COLORS.ink} strokeWidth={8} />
    <rect x={902} y={440} width={98} height={74} fill="none" stroke={PAL.rim} strokeWidth={6} />
    <line x1={792} y1={564} x2={880} y2={564} stroke={PAL.rim} strokeWidth={10} {...ROUND} />
    <g stroke={PAL.courtLine} strokeWidth={3} opacity={0.8} fill="none">
      <path d="M 800 568 L 812 630 M 826 568 L 831 630 M 850 568 L 848 630 M 874 568 L 866 630" />
      <path d="M 806 590 H 868 M 811 610 H 862" />
    </g>
  </g>
);

// ---------- cues ----------

const MusicNote: React.FC<{ color: string }> = ({ color }) => (
  <g>
    <ellipse cx={0} cy={0} rx={15} ry={11} fill={color} stroke={COLORS.ink} strokeWidth={5} transform="rotate(-18)" />
    <line x1={13} y1={-4} x2={13} y2={-38} stroke={COLORS.ink} strokeWidth={6} {...ROUND} />
    <path d="M 13 -38 q 22 7 12 26 q 4 -21 -12 -16" fill={color} stroke={COLORS.ink} strokeWidth={5} {...ROUND} />
  </g>
);

/** `remix`: notes leave the party window, arc past Stix and rise toward the hoop (visible in the Bulb zoom too). */
const Notes: React.FC<{ t: number; at: number; end: number }> = ({ t, at, end }) => {
  if (t < at || t > end) return null;
  return (
    <g>
      {[0, 1, 2, 3, 4].map((i) => {
        const span = 74;
        const local = (((t - at + i * 17) % span) + span) % span / span;
        const x = 240 + local * 520 + Math.sin(local * 6 + i) * 18;
        const y = 1020 - Math.pow(local, 1.2) * 550 + Math.sin(local * 5 + i * 1.4) * 16;
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${-14 + Math.sin(local * 4 + i) * 10}) scale(${0.8 + Math.sin(local * Math.PI) * 0.35})`}
            opacity={Math.sin(local * Math.PI) * 0.95}
          >
            <MusicNote color={PARTY_COLORS[i % PARTY_COLORS.length]} />
          </g>
        );
      })}
    </g>
  );
};

/** `credit`: the on-screen credit card (name + date), above Bulb and inside every Bulb zoom. */
const CreditCard: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = t - at;
  if (k < 0) return null;
  const s = interpolate(k, [0, 4, 8], [0.55, 1.08, 1], clamp);
  return (
    <g transform={`translate(645 670) scale(${s})`} opacity={interpolate(k, [0, 3], [0, 1], clamp)}>
      <rect x={5} y={7} width={330} height={130} rx={22} fill="#11172F" opacity={0.4} />
      <rect x={0} y={0} width={330} height={130} rx={22} fill={PAL.card} stroke={COLORS.ink} strokeWidth={8} />
      <rect x={18} y={24} width={58} height={58} rx={14} fill={COLORS.ink} />
      <path d="M 38 42 L 58 54 L 38 66 Z" fill={COLORS.yellow} />
      <text x={90} y={56} fontFamily={FONTS.display} fontSize={27} fill={COLORS.ink} style={{ letterSpacing: 1 }}>
        @larpniverse
      </text>
      <line x1={18} y1={92} x2={312} y2={92} stroke={PAL.cardEdge} strokeWidth={5} />
      <text x={90} y={122} fontFamily={FONTS.display} fontSize={26} fill={PAL.rim}>
        NOV 13
      </text>
      <circle cx={300} cy={54} r={7} fill={PAL.rim} />
      <circle cx={300} cy={78} r={7} fill={PARTY_COLORS[1]} />
    </g>
  );
};

// ---------- the scene ----------

export const CourtBack: React.FC<{ t: number }> = ({ t }) => {
  const cues = React.useContext(ExtrasCuesContext).court ?? [];
  const find = (cue: CourtCue) => cues.find((c) => c.cue === cue);
  const partyMoment = find("party");
  const flashMoment = find("flash");
  const remix = find("remix");
  const credit = find("credit");
  // fade in over the 6 frames before the cue so a party on line 1 is already lit on frame 0
  const party = partyMoment ? clamp01((t - partyMoment.key + 6) / 6) : 0;
  const flashK = flashMoment ? t - flashMoment.key : -1;
  const flash = flashK >= 0 && flashK <= 60 ? 0.5 + 0.5 * Math.sin(flashK * 1.7) : 0;
  const on = Math.max(party, flash > 0.55 ? 1 : 0);
  const color = PARTY_COLORS[Math.floor(t / 7) % PARTY_COLORS.length];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <Sky t={t} />
      <Town party={on} flash={flash} t={t} />
      <Fence />
      <CourtSurface t={t} />
      {/* warm light spilling from the party window across the court */}
      <path
        d={`M ${PARTY_WIN.x} ${PARTY_WIN.y + PARTY_WIN.h} L ${PARTY_WIN.x + PARTY_WIN.w} ${PARTY_WIN.y + PARTY_WIN.h} L 470 1520 L 0 1520 Z`}
        fill={color}
        opacity={0.035 + on * 0.07}
      />
      <path
        d={`M ${PARTY_WIN.x + 20} ${PARTY_WIN.y + PARTY_WIN.h} L ${PARTY_WIN.x + PARTY_WIN.w - 20} ${PARTY_WIN.y + PARTY_WIN.h} L 386 1520 L 84 1520 Z`}
        fill={PAL.star}
        opacity={0.03 + on * 0.05}
      />
      <Hoop />
      {remix && <Notes t={t} at={remix.key} end={remix.to + 60} />}
      {credit && <CreditCard t={t} at={credit.key} />}
    </svg>
  );
};

export const CourtFront: React.FC = () => null;

