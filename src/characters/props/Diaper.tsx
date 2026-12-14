import React from "react";
import { COLORS, LINE, ROUND } from "../style";

// A diaper for Stix, in Stix coordinates (hips at 300,590). Drawn over legs + torso, under the arms.
// `pop` 0..1 scales it in from the hips when he puts it on.

export const Diaper: React.FC<{ pop?: number }> = ({ pop = 1 }) => {
  if (pop <= 0) return null;
  const line = { stroke: COLORS.ink, strokeWidth: LINE.detail, ...ROUND };
  return (
    <g transform={`translate(300 600) scale(${pop}) translate(-300 -600)`}>
      {/* body */}
      <path
        d="M 222 552 Q 300 540 378 552 L 386 602 Q 352 614 338 654 Q 300 668 262 654 Q 248 614 214 602 Z"
        fill={COLORS.skin}
        stroke={COLORS.ink}
        strokeWidth={LINE.main}
        {...ROUND}
      />
      {/* one shade strip along the bottom, like the rest of the style */}
      <path d="M 268 644 Q 300 654 332 644" fill="none" stroke={COLORS.shade} strokeWidth={10} {...ROUND} />
      {/* waistband */}
      <path d="M 226 568 Q 300 556 374 568" fill="none" {...line} />
      {/* leg-hole frills */}
      <path d="M 232 606 Q 250 616 256 636" fill="none" {...line} />
      <path d="M 368 606 Q 350 616 344 636" fill="none" {...line} />
      {/* sticky tabs in the brand blue */}
      <rect x={220} y={556} width={30} height={22} rx={6} fill={COLORS.bowTie} {...line} />
      <rect x={350} y={556} width={30} height={22} rx={6} fill={COLORS.bowTie} {...line} />
    </g>
  );
};
