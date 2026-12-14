import React from "react";
import { COLORS, LINE, ROUND } from "../../characters/style";

// The giant phone standing behind the cast (EP004 shop, EP006 phone feed), shared so both scenes match.
// Drawn in scene coordinates (1080x1920). Flat colours, ink 12 / 8, no gradients.

export const PHONE = { x: 220, y: 100, w: 640, h: 1400, r: 70 } as const;
export const SCREEN = { x: 250, y: 170, w: 580, h: 1260, r: 36 } as const;

/** the notch sits in the bezel above the screen (124–146), so it never covers the app */
export const NOTCH = { x: 480, y: 124, w: 120, h: 22, r: 11 } as const;

export const PHONE_SHELL = { phone: "#2B2D42", screen: "#FFFFFF" } as const;

export type PhoneShellProps = {
  /** body colour (default: the dark grey of the shop phone) */
  phone?: string;
  /** screen colour; the scene draws its pages inside a clip of SCREEN on top */
  screen?: string;
};

/** body + screen + notch, in that order (pages are clipped and drawn by the scene itself). */
export const PhoneShell: React.FC<PhoneShellProps> = ({
  phone = PHONE_SHELL.phone,
  screen = PHONE_SHELL.screen,
}) => (
  <>
    <rect x={PHONE.x} y={PHONE.y} width={PHONE.w} height={PHONE.h} rx={PHONE.r} fill={phone} stroke={COLORS.ink} strokeWidth={LINE.main} {...ROUND} />
    <rect x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx={SCREEN.r} fill={screen} stroke={COLORS.ink} strokeWidth={LINE.detail} {...ROUND} />
    <rect x={NOTCH.x} y={NOTCH.y} width={NOTCH.w} height={NOTCH.h} rx={NOTCH.r} fill={COLORS.ink} />
  </>
);
