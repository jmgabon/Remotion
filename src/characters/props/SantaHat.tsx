import React from "react";
import { COLORS, LINE, ROUND } from "../style";

// A Santa hat for Stix, in Stix coordinates (head centre 300,180, radius 150; brows start ~y 112).
// Drawn inside the head group, so it tilts with the head. The tip flops over to screen-right with a pompom
// that swings a little (`swing` in degrees). `pop` 0..1 scales it in from the head top.

export const HAT = { red: "#E63946", redDark: "#B82A35", fur: "#FFFFFF", furShade: "#DCE3EA" } as const;

export const SantaHat: React.FC<{ pop?: number; swing?: number }> = ({ pop = 1, swing = 0 }) => {
  if (pop <= 0) return null;
  const line = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };
  // fluffy band: a row of bumps along a gentle arc from x 150 to 450
  const bumps = Array.from({ length: 7 }, (_, i) => {
    const x = 160 + i * 47;
    const y = 86 - Math.sin((i / 6) * Math.PI) * 14;
    return { x, y };
  });
  return (
    <g transform={`translate(0 -20) translate(300 70) scale(${pop}) translate(-300 -70)`}>
      {/* cone: from the band up and over to the right; the floppy part hangs down */}
      <path
        d="M 168 80 Q 200 -40 330 -70 Q 430 -90 486 -10 Q 504 22 498 60 L 470 58 Q 466 10 420 -8 Q 410 40 432 80 Z"
        fill={HAT.red}
        {...line}
      />
      {/* one shade strip, like the rest of the style */}
      <path d="M 300 -50 Q 380 -66 440 -30" fill="none" stroke={HAT.redDark} strokeWidth={14} {...ROUND} />
      {/* pompom swings from the tip */}
      <g transform={`rotate(${swing} 486 58)`}>
        <circle cx={486} cy={88} r={34} fill={HAT.fur} {...line} />
        <path d="M 468 102 Q 482 112 500 106" fill="none" stroke={HAT.furShade} strokeWidth={8} {...ROUND} />
      </g>
      {/* fur band */}
      <path
        d={`M 150 96 ${bumps.map((b) => `Q ${b.x} ${b.y - 30} ${b.x + 23} ${b.y - 4}`).join(" ")} L 458 96 Q 300 128 150 96 Z`}
        fill={HAT.fur}
        {...line}
      />
      <path d="M 180 104 Q 300 124 420 104" fill="none" stroke={HAT.furShade} strokeWidth={8} {...ROUND} />
    </g>
  );
};
