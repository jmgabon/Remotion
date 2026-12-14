import React from "react";
import { AbsoluteFill } from "remotion";
import { EARTH_SURFACE, EarthSurfaceBack, EarthSurfaceFront } from "../backgrounds/earth/EarthSurface";
import { JUPITER_CLOUDS, JupiterCloudsBack, JupiterCloudsFront } from "../backgrounds/jupiter/JupiterClouds";
import { NEPTUNE_CLOUDS, NeptuneCloudsBack, NeptuneCloudsFront } from "../backgrounds/neptune/NeptuneClouds";
import { Jupiter } from "../backgrounds/space/Jupiter";
import { Neptune } from "../backgrounds/space/Neptune";
import { SHOP_APP, ShopAppBack, ShopAppFront } from "../backgrounds/shop/ShopApp";
import { PHONE_FEED, PhoneFeedBack, PhoneFeedFront } from "../backgrounds/phonefeed/PhoneFeed";
import { SCHOOL, SchoolBack, SchoolFront } from "../backgrounds/school/Classroom";
import { COURT, CourtBack, CourtFront } from "../backgrounds/court/Court";
import { SpaceBackdrop } from "../backgrounds/space/SpaceBackdrop";
import type { BackgroundName, BulbSpot, StixSpot } from "./script";
import type { ExtrasName } from "../backgrounds/extras/SceneExtras";

// Script background names → scene layers. Back is drawn behind the characters, Front over them.
// `frame` drives the slow cloud drift / planet spin (cheap: just a translate).

type Layer = React.FC<{ frame: number; extras?: ExtrasName }>;
export type SceneDef = { ground: number; Back: Layer; Front: Layer };

const DRIFT = 1.2; // px per frame

export const SCENES: Record<BackgroundName, SceneDef> = {
  space: {
    ground: 1560,
    Back: ({ frame }) => (
      <SpaceBackdrop>
        <Jupiter x={540} y={420} size={560} spin={frame * 0.3} />
      </SpaceBackdrop>
    ),
    Front: () => null,
  },
  "space-neptune": {
    ground: 1560,
    Back: ({ frame }) => (
      <SpaceBackdrop>
        <Neptune x={540} y={420} size={560} spin={frame * 0.3} />
      </SpaceBackdrop>
    ),
    Front: () => null,
  },
  "neptune-day": {
    ground: NEPTUNE_CLOUDS.ground,
    Back: ({ frame }) => <NeptuneCloudsBack time="day" drift={frame * DRIFT} />,
    Front: ({ frame }) => <NeptuneCloudsFront time="day" drift={frame * DRIFT} />,
  },
  "neptune-night": {
    ground: NEPTUNE_CLOUDS.ground,
    Back: ({ frame }) => <NeptuneCloudsBack time="night" drift={frame * DRIFT} />,
    Front: ({ frame }) => <NeptuneCloudsFront time="night" drift={frame * DRIFT} />,
  },
  "jupiter-day": {
    ground: JUPITER_CLOUDS.ground,
    Back: ({ frame }) => <JupiterCloudsBack time="day" drift={frame * DRIFT} />,
    Front: ({ frame }) => <JupiterCloudsFront time="day" drift={frame * DRIFT} />,
  },
  "jupiter-night": {
    ground: JUPITER_CLOUDS.ground,
    Back: ({ frame }) => <JupiterCloudsBack time="night" drift={frame * DRIFT} />,
    Front: ({ frame }) => <JupiterCloudsFront time="night" drift={frame * DRIFT} />,
  },
  "earth-day": {
    ground: EARTH_SURFACE.ground,
    Back: ({ frame, extras }) => <EarthSurfaceBack time="day" drift={frame * DRIFT} t={frame} extras={extras} />,
    Front: () => <EarthSurfaceFront time="day" />,
  },
  "earth-night": {
    ground: EARTH_SURFACE.ground,
    Back: ({ frame, extras }) => <EarthSurfaceBack time="night" drift={frame * DRIFT} t={frame} extras={extras} />,
    Front: () => <EarthSurfaceFront time="night" />,
  },
  "earth-snow-day": {
    ground: EARTH_SURFACE.ground,
    Back: ({ frame, extras }) => <EarthSurfaceBack time="day" drift={frame * DRIFT} snow t={frame} extras={extras} />,
    Front: ({ frame }) => <EarthSurfaceFront time="day" snow t={frame} />,
  },
  "earth-snow-night": {
    ground: EARTH_SURFACE.ground,
    Back: ({ frame, extras }) => <EarthSurfaceBack time="night" drift={frame * DRIFT} snow t={frame} extras={extras} />,
    Front: ({ frame }) => <EarthSurfaceFront time="night" snow t={frame} />,
  },
  "shop-app": {
    ground: SHOP_APP.ground,
    Back: ({ frame }) => <ShopAppBack t={frame} />,
    Front: () => <ShopAppFront />,
  },
  "phone-feed": {
    ground: PHONE_FEED.ground,
    Back: ({ frame }) => <PhoneFeedBack t={frame} />,
    Front: () => <PhoneFeedFront />,
  },
  school: {
    ground: SCHOOL.ground,
    Back: ({ frame }) => <SchoolBack t={frame} />,
    Front: () => <SchoolFront />,
  },
  "court-night": {
    ground: COURT.ground,
    Back: ({ frame }) => <CourtBack t={frame} />,
    Front: () => <CourtFront />,
  },
};

/** Stix's feet x for each cast spot. On the right he is flipped so he faces the middle. */
export const STIX_X: Record<StixSpot, number> = { left: 340, center: 540, right: 740 };

/** Bulb's glass centre for each cast spot (y is a fixed height, not tied to the ground). */
export const BULB_AT: Record<BulbSpot, { x: number; y: number }> = {
  left: { x: 240, y: 900 },
  right: { x: 820, y: 900 },
  top: { x: 540, y: 430 },
};

export const BackgroundLayer: React.FC<{ name: BackgroundName; frame: number; front?: boolean; extras?: ExtrasName }> = ({
  name,
  frame,
  front,
  extras,
}) => {
  const S = front ? SCENES[name].Front : SCENES[name].Back;
  return (
    <AbsoluteFill>
      <S frame={frame} extras={extras} />
    </AbsoluteFill>
  );
};
