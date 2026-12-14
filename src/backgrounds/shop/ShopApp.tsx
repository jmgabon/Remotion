import React from "react";
import { interpolate } from "remotion";
import { COLORS, LINE, ROUND } from "../../characters/style";
import { FONTS } from "../../fonts";
import { ExtrasCuesContext } from "../extras/SceneExtras";
import { SCREEN, PhoneShell } from "../parts/PhoneFrame";

// "shop-app" scene (EP004): an online flash sale on a giant phone standing behind the cast.
// Generic shop only: no real store name, logo or colour scheme. Flat colours, ink 12/8, no gradients.
//   <ShopAppBack t={frame} />  <Stix y={SHOP_APP.ground} />  <ShopAppFront />
// The screen acts out script lines with "cue" (no top-level "extras" needed):
//   stock  — "ONLY 2 LEFT!" flashes and shakes while the line plays
//   rush   — the sold counter races up and "SOLD!" tags pop around the gadget
//   return — the page slides over to a "RETURN REQUEST" page (stays until the next screen cue)
//   cookies — a card pops up in the Bulb-zoom band: a cookie jar with 10 cookies ("MEH"), which drops to 2 on the
//             line's key word (e.g. "TWO") and gets an "ONLY 2!" tag (the 1975 cookie-jar study)
// Layout rule (measured on the EP004 render): the hook card covers screen y ~170–490 for 1.7 s, and the hook close-up
// (zoom 1.6 on Stix) maps scene y 650 → screen ~560, so the stock pill sits at scene y 650 (just above Stix's head,
// top 686) to be readable on frame 0. The Bulb zoom is tight (~2.35x, view ~x 590–1050, y 560–1380, because the
// camera pushes in until Stix is out of shot), so the gags Bulb's lines need (sold counter, SOLD! tags, the return
// reason + "SENT BACK!" stamp) sit in the band x 600–840, y 580–750, right above Bulb's head (top ~760).
// The lower screen is mostly hidden by the cast and the captions.

export const SHOP_APP = {
  /** y where characters stand (same as Earth, so cast spots and camera framing match) */
  ground: 1520,
} as const;

export const SHOP_CUES = ["stock", "rush", "return", "cookies"] as const;
export type ShopCue = (typeof SHOP_CUES)[number];
/** `key` = frame of the line's key word (the SHOUTED word / first number): "cookies" swaps the jar there */
export type ScreenCue = { cue: ShopCue; from: number; to: number; key?: number };

const W = 1080;
const H = 1920;
const ink = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };
const thin = { stroke: COLORS.ink, strokeWidth: LINE.detail, ...ROUND };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const PAL = {
  wall: ["#BFD6FF", "#CADDFF", "#D5E4FF", "#E0EBFF"],
  floor: "#F2C14E",
  floorLine: "#D9A73A",
  phone: "#2B2D42",
  screen: "#FFFFFF",
  red: "#FF3B3B",
  green: "#2BB673",
  grey: "#9AA3AD",
  gadget: "#9B6BFF",
  gadgetDark: "#7A4FE0",
  box: "#D9A066",
  boxDark: "#B9814A",
} as const;

// phone + screen rectangles (shared with the EP006 phone feed, see parts/PhoneFrame)

const Text: React.FC<{ x: number; y: number; size: number; fill?: string; anchor?: "start" | "middle" | "end"; children: React.ReactNode }> = ({
  x,
  y,
  size,
  fill = COLORS.ink,
  anchor = "middle",
  children,
}) => (
  <text x={x} y={y} fontFamily={FONTS.display} fontSize={size} fill={fill} textAnchor={anchor}>
    {children}
  </text>
);

/** which screen state is showing at frame t */
const screenAt = (t: number, cues: ScreenCue[]) => {
  const started = cues.filter((c) => c.from <= t);
  const active = started[started.length - 1];
  const page = active?.cue === "return" ? "return" : "shop";
  // when the page last switched (for the slide-over)
  let switchAt = -999;
  let prev = "shop";
  for (const c of started) {
    const p = c.cue === "return" ? "return" : "shop";
    if (p !== prev) switchAt = c.from;
    prev = p;
  }
  return { active, page, switchAt };
};

const fmt = (n: number) => (n >= 9999 ? "10K+" : Math.round(n).toLocaleString("en-US"));

// ---------- the shop page ----------
const Gadget: React.FC<{ t: number }> = ({ t }) => {
  const blink = Math.floor(t / 15) % 2 === 0;
  const wob = Math.sin(t / 10) * 3;
  return (
    <g transform={`translate(722 445) rotate(${wob}) scale(0.88)`}>
      <path d="M 30 -70 L 50 -120" {...thin} fill="none" />
      <circle cx={52} cy={-126} r={13} fill={blink ? PAL.red : "#FFB3B3"} {...thin} />
      <rect x={-95} y={-75} width={190} height={150} rx={40} fill={PAL.gadget} {...ink} />
      <circle cx={-45} cy={-10} r={26} fill="#FFFFFF" {...thin} />
      <circle cx={-45} cy={-10} r={9} fill={COLORS.ink} />
      <rect x={10} y={-30} width={55} height={22} rx={11} fill={COLORS.yellow} {...thin} />
      <rect x={10} y={10} width={55} height={22} rx={11} fill={PAL.gadgetDark} {...thin} />
      <Text x={0} y={62} size={34} fill="#FFFFFF">?</Text>
    </g>
  );
};

const SoldTags: React.FC<{ t: number; rush?: ScreenCue }> = ({ t, rush }) => {
  if (!rush) return null;
  const spots = [
    { x: 650, y: 602, r: -12 },
    { x: 790, y: 598, r: 10 },
    { x: 718, y: 460, r: 4 },
    { x: 655, y: 722, r: 8 },
    { x: 795, y: 718, r: -8 },
  ];
  const fade = interpolate(t, [rush.to, rush.to + 20], [1, 0], clamp);
  if (fade <= 0) return null;
  return (
    <g opacity={fade}>
      {spots.map((s, i) => {
        const k = t - rush.from - i * 6;
        if (k < 0) return null;
        const pop = interpolate(k, [0, 4, 8], [0.2, 1.25, 1], clamp);
        return (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${pop})`}>
            <rect x={-62} y={-26} width={124} height={52} rx={10} fill={PAL.red} {...thin} />
            <Text x={0} y={16} size={36} fill="#FFFFFF">SOLD!</Text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- cookie-jar card ("cookies" cue) ----------
const Cookie: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 17 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#D9A066" stroke={COLORS.ink} strokeWidth={5} />
    <circle cx={-6} cy={-5} r={3.5} fill="#5A3A22" />
    <circle cx={6} cy={2} r={3.5} fill="#5A3A22" />
    <circle cx={-2} cy={8} r={3} fill="#5A3A22" />
  </g>
);
// 10 cookies piled in the jar (bottom row first); the last two left are the bottom-middle ones
const PILE = [
  [-40, 50], [0, 52], [40, 50],
  [-20, 22], [20, 22], [-44, 18], [44, 18],
  [0, -6], [-28, -10], [28, -10],
] as const;
const KEEP = [0, 1]; // indices still in the jar after the drop

const CookieCard: React.FC<{ t: number; cue?: ScreenCue }> = ({ t, cue }) => {
  if (!cue) return null;
  const k = t - cue.from;
  const show = interpolate(k, [0, 6], [0, 1], clamp) * interpolate(t, [cue.to - 2, cue.to + 8], [1, 0], clamp);
  if (show <= 0) return null;
  const key = cue.key ?? Math.round((cue.from + cue.to) / 2);
  const after = t >= key;
  const kk = t - key;
  const shake = after ? Math.sin(kk * 2.2) * interpolate(kk, [0, 14], [7, 0], clamp) : 0;
  const pop = interpolate(k, [0, 4, 8], [0.3, 1.12, 1], clamp);
  return (
    // placed where the Bulb zoom (with its slow creep) really looks on this line: ~x 640–1020, y 620–760,
    // popping out over the phone's edge onto the wall (EP004 v4 render)
    <g opacity={show} transform={`translate(825 690) scale(${pop})`}>
      <rect x={-162} y={-66} width={324} height={132} rx={22} fill="#FFFFFF" {...thin} />
      <g transform={`translate(${-82 + shake} 4) scale(0.76)`}>
        {/* jar: lid, glass, cookies */}
        <rect x={-50} y={-70} width={100} height={22} rx={6} fill={PAL.red} {...thin} />
        <rect x={-62} y={-48} width={124} height={124} rx={26} fill="#EAF4FB" {...thin} />
        {PILE.map(([x, y], i) => {
          if (!after || KEEP.indexOf(i) >= 0) return <Cookie key={i} x={x * 0.95} y={y - 4} />;
          // the others fly up out of the jar right on the key word
          const fly = interpolate(kk, [0, 8], [0, 1], clamp);
          if (fly >= 1) return null;
          return <Cookie key={i} x={x * 0.95 + x * fly} y={y - 4 - fly * 120} />;
        })}
      </g>
      {/* verdict on the right */}
      {after ? (
        <g transform={`translate(78 0) scale(${interpolate(kk, [0, 4, 8], [0.4, 1.2, 1], clamp)}) rotate(-6)`}>
          <rect x={-50} y={-30} width={100} height={60} rx={12} fill={PAL.red} {...thin} />
          <Text x={0} y={-2} size={26} fill="#FFFFFF">ONLY</Text>
          <Text x={0} y={24} size={26} fill="#FFFFFF">2!</Text>
        </g>
      ) : (
        <Text x={78} y={14} size={44} fill={PAL.grey}>MEH</Text>
      )}
    </g>
  );
};

const ShopPage: React.FC<{ t: number; cues: ScreenCue[] }> = ({ t, cues }) => {
  const { active } = screenAt(t, cues);
  // stock pill: gentle pulse; hard red/yellow flash + shake while a "stock" line plays
  const stockOn = active?.cue === "stock" && t < active.to;
  const k = stockOn ? t - active.from : 0;
  const flash = stockOn && Math.floor(k / 5) % 2 === 1;
  const shake = stockOn ? Math.sin(k * 1.9) * 8 : 0;
  const pulse = stockOn ? 1.08 + Math.sin(k / 2) * 0.04 : 1 + Math.sin(t / 9) * 0.025;
  // sold counter: races up during each "rush" line, then stays
  let sold = 1204;
  let rush: ScreenCue | undefined;
  for (const c of cues) {
    if (c.cue !== "rush" || c.from > t) continue;
    rush = c;
    const p = interpolate(t, [c.from, Math.max(c.from + 1, c.to - 6)], [0, 1], clamp);
    sold = sold + (9999 - sold) * (1 - (1 - p) ** 2);
  }
  // countdown: 00:12:12 ticking down once per second
  const left = Math.max(0, 12 * 60 + 12 - Math.floor(t / 30));
  const two = (n: number) => (n < 10 ? `0${n}` : String(n));
  const mm = two(Math.floor(left / 60));
  const ss = two(left % 60);
  return (
    <g>
      {/* sale banner */}
      <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={120} fill={COLORS.yellow} />
      <path d={`M ${SCREEN.x} ${SCREEN.y + 120} L ${SCREEN.x + SCREEN.w} ${SCREEN.y + 120}`} {...thin} />
      <Text x={540} y={SCREEN.y + 95} size={86}>12.12 SALE</Text>
      <Text x={540} y={340} size={38} fill={PAL.red}>{`ENDS IN 00:${mm}:${ss}`}</Text>
      {/* price (left column) */}
      <Text x={285} y={420} size={40} fill={PAL.grey} anchor="start">$99.00</Text>
      <path d="M 282 406 L 420 406" stroke={PAL.grey} strokeWidth={6} />
      <Text x={285} y={492} size={74} fill={PAL.red} anchor="start">$19.99</Text>
      {/* stars (left, under the price) */}
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          transform={`translate(${305 + i * 52} 548)`}
          d="M 0 -20 L 6 -6 L 20 -6 L 8 3 L 13 18 L 0 9 L -13 18 L -8 3 L -20 -6 L -6 -6 Z"
          fill={COLORS.yellow}
          {...thin}
          strokeWidth={5}
        />
      ))}
      {/* stock pill: low enough to clear the hook card in the opening close-up */}
      <g transform={`translate(${425 + shake} 650) scale(${pulse})`}>
        <rect x={-162} y={-45} width={324} height={90} rx={45} fill={flash ? COLORS.yellow : PAL.red} {...ink} />
        <Text x={0} y={18} size={46} fill={flash ? COLORS.ink : "#FFFFFF"}>ONLY 2 LEFT!</Text>
      </g>
      {/* gadget + sold counter (right column) */}
      <Gadget t={t} />
      <g opacity={cues.some((c) => c.cue === "cookies" && c.from <= t && t < c.to + 8) ? 0 : 1}>
        <path d="M 610 668 q -10 -22 6 -40 q 2 16 14 20 q 8 -12 4 -26 q 22 18 12 46 z" fill={PAL.red} {...thin} />
        <Text x={648} y={668} size={36} anchor="start">{`${fmt(sold)} SOLD`}</Text>
      </g>
      <SoldTags t={t} rush={rush} />
      {/* buy button (mostly behind the cast) */}
      <rect x={420} y={990} width={280} height={110} rx={30} fill={PAL.green} {...ink} />
      <Text x={560} y={1066} size={58} fill="#FFFFFF">BUY NOW</Text>
    </g>
  );
};

// ---------- the return page ----------
const ReturnPage: React.FC<{ t: number; since: number }> = ({ t, since }) => {
  const bob = Math.sin(t / 8) * 6;
  // "SENT BACK!" stamp slams on a moment after the page arrives
  const stamp = interpolate(since, [10, 14, 18], [2.2, 0.92, 1], clamp);
  const stampOn = since >= 10;
  return (
    <g>
      <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={120} fill={PAL.grey} />
      <path d={`M ${SCREEN.x} ${SCREEN.y + 120} L ${SCREEN.x + SCREEN.w} ${SCREEN.y + 120}`} {...thin} />
      <Text x={540} y={SCREEN.y + 92} size={74} fill="#FFFFFF">RETURNS</Text>
      <Text x={540} y={345} size={42}>RETURN REQUEST</Text>
      {/* return arrow (left) */}
      <g transform={`translate(380 480)`}>
        <path d="M 60 40 Q 60 -40 -10 -40 L -40 -40" fill="none" {...ink} strokeWidth={22} />
        <path d="M -30 -80 L -80 -40 L -30 0" fill="none" {...ink} strokeWidth={22} />
      </g>
      {/* parcel (right) */}
      <g transform={`translate(705 ${455 + bob}) scale(0.85)`}>
        <path d="M -100 -40 L 0 -85 L 100 -40 L 0 5 Z" fill={PAL.boxDark} {...ink} />
        <path d="M -100 -40 L 0 5 L 0 105 L -100 60 Z" fill={PAL.box} {...ink} />
        <path d="M 100 -40 L 0 5 L 0 105 L 100 60 Z" fill={PAL.boxDark} {...ink} />
        <path d="M -50 -62 L 50 -17" stroke={COLORS.yellow} strokeWidth={14} />
      </g>
      <Text x={712} y={612} size={32}>REASON:</Text>
      <Text x={712} y={655} size={40} fill={PAL.red}>PANIC-BOUGHT</Text>
      {stampOn && (
        <g transform={`translate(712 715) rotate(-7) scale(${stamp})`}>
          <rect x={-120} y={-30} width={240} height={60} rx={8} fill="#FFFFFF" stroke={PAL.red} strokeWidth={8} />
          <Text x={0} y={17} size={42} fill={PAL.red}>SENT BACK!</Text>
        </g>
      )}
      <rect x={420} y={990} width={280} height={110} rx={30} fill={PAL.grey} {...ink} />
      <Text x={560} y={1066} size={58} fill="#FFFFFF">RETURN</Text>
    </g>
  );
};

// ---------- side decoration: little sale tags bobbing beside the phone ----------
const TAGS = [
  { x: 110, y: 260, r: -16, s: "%" },
  { x: 150, y: 560, r: 12, s: "$" },
  { x: 965, y: 230, r: 14, s: "%" },
  { x: 990, y: 560, r: -10, s: "$" },
];
const SideTags: React.FC<{ t: number }> = ({ t }) => (
  <>
    {TAGS.map((g, i) => (
      <g key={i} transform={`translate(${g.x} ${g.y + Math.sin(t / 20 + i * 1.7) * 14}) rotate(${g.r + Math.sin(t / 26 + i) * 6})`}>
        <path d="M -44 -30 L 26 -30 L 50 0 L 26 30 L -44 30 Z" fill={i % 2 ? COLORS.yellow : "#FFFFFF"} {...thin} />
        <circle cx={28} cy={0} r={7} fill={PAL.wall[0]} {...thin} strokeWidth={5} />
        <Text x={-10} y={16} size={44}>{g.s}</Text>
      </g>
    ))}
  </>
);

export const ShopAppBack: React.FC<{ t: number }> = ({ t }) => {
  const { screen: cues } = React.useContext(ExtrasCuesContext);
  const { page, switchAt } = screenAt(t, cues);
  // slide the new page in from the right over 8 frames
  const slide = interpolate(t - switchAt, [0, 8], [SCREEN.w, 0], clamp);
  const stops = [0, 480, 900, 1250, SHOP_APP.ground];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <defs>
        <clipPath id="shop-screen">
          <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx={SCREEN.r} />
        </clipPath>
      </defs>
      {PAL.wall.map((c, i) => (
        <rect key={c} x={0} y={stops[i]} width={W} height={stops[i + 1] - stops[i]} fill={c} />
      ))}
      {/* floor */}
      <rect x={0} y={SHOP_APP.ground} width={W} height={H - SHOP_APP.ground} fill={PAL.floor} />
      {[1600, 1700, 1820].map((y) => (
        <path key={y} d={`M 0 ${y} L ${W} ${y}`} stroke={PAL.floorLine} strokeWidth={6} />
      ))}
      <path d={`M 0 ${SHOP_APP.ground} L ${W} ${SHOP_APP.ground}`} {...ink} />
      <SideTags t={t} />
      {/* phone */}
      <ellipse cx={540} cy={SHOP_APP.ground - 6} rx={340} ry={22} fill={PAL.floorLine} />
      <PhoneShell phone={PAL.phone} screen={PAL.screen} />
      <g clipPath="url(#shop-screen)">
        {page === "return" ? (
          <>
            <g transform={`translate(${slide - SCREEN.w} 0)`}>
              <ShopPage t={t} cues={cues} />
            </g>
            <g transform={`translate(${slide} 0)`}>
              <ReturnPage t={t} since={t - switchAt} />
            </g>
          </>
        ) : (
          <>
            {switchAt > -999 && slide > 0 && (
              <g transform={`translate(${slide - SCREEN.w} 0)`}>
                <ReturnPage t={t} since={99} />
              </g>
            )}
            <g transform={`translate(${switchAt > -999 ? slide : 0} 0)`}>
              <ShopPage t={t} cues={cues} />
            </g>
          </>
        )}
      </g>
      {/* pop-up card drawn outside the screen clip: it sticks out over the phone's edge */}
      <CookieCard t={t} cue={cues.filter((c) => c.cue === "cookies" && c.from <= t).pop()} />
    </svg>
  );
};

export const ShopAppFront: React.FC = () => null;
