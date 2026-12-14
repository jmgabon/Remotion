import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { BulbActor, StixActor } from "../../animations/Actors";
import { WIND_SWING } from "../../animations/actions";
import { Stix } from "../../characters/stix/Stix";
import { Bulb } from "../../characters/bulb/Bulb";
import { SpaceBackdrop } from "../space/SpaceBackdrop";
import { Jupiter } from "../space/Jupiter";
import { Earth } from "../space/Earth";
import { EARTH_SURFACE, EarthSurfaceBack, EarthSurfaceFront } from "../earth/EarthSurface";
import { JUPITER_CLOUDS, JupiterCloudsBack, JupiterCloudsFront } from "../jupiter/JupiterClouds";
import { NEPTUNE_CLOUDS, NeptuneCloudsBack, NeptuneCloudsFront } from "../neptune/NeptuneClouds";
import { Neptune } from "../space/Neptune";
import { FallBack, FallFront } from "../fall/FallScene";
import { SHOP_APP, ShopAppBack, ShopAppFront } from "../shop/ShopApp";
import { SCHOOL, SchoolBack, SchoolFront } from "../school/Classroom";
import { COURT, CourtBack, CourtFront } from "../court/Court";
import { PHONE_FEED, PhoneFeedBack, PhoneFeedFront } from "../phonefeed/PhoneFeed";
import { KeysOverlay } from "../extras/KeysOverlay";
import { ExtrasCuesContext } from "../extras/SceneExtras";
import { TapeOverlay } from "../../episodes/TapeOverlay";
import { STIX } from "../../characters/stix/Stix";

export type BackgroundPreviewProps = {
  view:
    | "planets"
    | "clouds-day"
    | "clouds-night"
    | "earth-day"
    | "earth-night"
    | "christmas"
    | "shop"
    | "school"
    | "phone-feed"
    | "court"
    | "tape"
    | "space-neptune"
    | "neptune-day"
    | "neptune-night"
    | "fall-neptune-day"
    | "fall-neptune-night"
    | "fall-neptune-wind"
    | "fall-neptune-wind-grid";
};

// Neptune windy fall, as in an episode (Stix cast left at x 340, Bulb right).
const WindFall: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <FallBack name="neptune-day" t={t} />
      <StixActor x={340} y={1560} wind actions={[{ at: -30, action: "fall" }]} beats={[{ at: -30, emotion: "panicked" }]} />
      <BulbActor x={820} y={900} windSince={t + 30} />
      <FallFront name="neptune-day" t={t} avoidX={[110, 570]} />
    </AbsoluteFill>
  );
};

const ChristmasPreview: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill>
      <EarthSurfaceBack time="night" snow t={t} drift={t * 1.2} extras="christmas" />
      <StixActor x={340} y={EARTH_SURFACE.ground} beats={[{ at: 0, wear: "santa-hat", emotion: "worried" }]} />
      <BulbActor x={820} y={900} />
      <EarthSurfaceFront time="night" snow t={t} />
    </AbsoluteFill>
  );
};

// EP004 shop-app: cast in place, the three screen cues in a row (stock 0–75, rush 90–180, return 195–285, stock again).
const SHOP_DEMO = {
  sleighs: [],
  screen: [
    { cue: "stock" as const, from: 0, to: 75 },
    { cue: "rush" as const, from: 90, to: 180 },
    { cue: "return" as const, from: 195, to: 285 },
    { cue: "stock" as const, from: 285, to: 330 },
  ],
};
const ShopPreview: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <ExtrasCuesContext.Provider value={SHOP_DEMO}>
      <AbsoluteFill>
        <ShopAppBack t={t} />
        <StixActor x={340} y={SHOP_APP.ground} beats={[{ at: 0, emotion: "panicked" }]} />
        <BulbActor x={820} y={900} />
        <ShopAppFront />
      </AbsoluteFill>
    </ExtrasCuesContext.Provider>
  );
};

// EP005 school: cast in place, the chalk cues in a row (ban 8, kid 90, tall 180, news 270, grave 312, cross 322).
const SCHOOL_DEMO = {
  sleighs: [],
  screen: [],
  board: [
    { cue: "ban" as const, from: 0, to: 75, key: 8 },
    { cue: "kid" as const, from: 75, to: 165, key: 90 },
    { cue: "tall" as const, from: 165, to: 255, key: 180 },
    { cue: "news" as const, from: 255, to: 305, key: 270 },
    { cue: "grave" as const, from: 305, to: 320, key: 312 },
    { cue: "cross" as const, from: 320, to: 340, key: 322 },
  ],
};
const SchoolPreview: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <ExtrasCuesContext.Provider value={SCHOOL_DEMO}>
      <AbsoluteFill>
        <SchoolBack t={t} />
        <StixActor x={340} y={SCHOOL.ground} beats={[{ at: 0, gesture: "sixSeven", until: 340 }]} />
        <BulbActor x={820} y={900} />
        <SchoolFront />
      </AbsoluteFill>
    </ExtrasCuesContext.Provider>
  );
};

// EP006 phone-feed: cast in place, the five screen cues in a row (reveal 0, clips 60, survivor 130, juno 200, years 275).
const PHONE_DEMO = {
  sleighs: [],
  screen: [],
  phone: [
    { cue: "reveal" as const, from: 0, to: 60, key: 15 },
    { cue: "clips" as const, from: 60, to: 130, key: 75 },
    { cue: "survivor" as const, from: 130, to: 200, key: 145 },
    { cue: "juno" as const, from: 200, to: 275, key: 215 },
    { cue: "years" as const, from: 275, to: 330, key: 285 },
  ],
};
const PhoneFeedPreview: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <ExtrasCuesContext.Provider value={PHONE_DEMO}>
      <AbsoluteFill>
        <PhoneFeedBack t={t} />
        <StixActor x={340} y={PHONE_FEED.ground} />
        <BulbActor x={820} y={900} />
        <PhoneFeedFront />
      </AbsoluteFill>
    </ExtrasCuesContext.Provider>
  );
};

// EP007 court-night: Stix dribbles while all four cues play (party 0, credit 80, remix 170, flash 260).
const COURT_DEMO = {
  sleighs: [],
  screen: [],
  court: [
    { cue: "party" as const, from: 0, to: 330, key: 0 },
    { cue: "credit" as const, from: 70, to: 330, key: 80 },
    { cue: "remix" as const, from: 160, to: 250, key: 170 },
    { cue: "flash" as const, from: 250, to: 330, key: 260 },
  ],
};
const CourtPreview: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <ExtrasCuesContext.Provider value={COURT_DEMO}>
      <AbsoluteFill>
        <CourtBack t={t} />
        <StixActor x={340} y={COURT.ground} beats={[{ at: 0, gesture: "dribble", until: 400 }]} />
        <BulbActor x={820} y={900} />
        <CourtFront />
      </AbsoluteFill>
    </ExtrasCuesContext.Provider>
  );
};

// EP006 tape look: frame 0 of the episode (helmet + the banded Jupiter in space + keys swarm + REC ● / 2011 stamp).
const TAPE_DEMO = {
  sleighs: [],
  screen: [],
  keys: [{ from: 0, to: 330, key: 0, line: 0 }],
};
const TapePreview: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <ExtrasCuesContext.Provider value={TAPE_DEMO}>
      <AbsoluteFill>
        <SpaceBackdrop>
          <Jupiter x={540} y={420} size={560} spin={t * 0.3} />
        </SpaceBackdrop>
        <StixActor x={340} y={1560} beats={[{ at: 0, wear: "helmet", emotion: "panicked" }]} />
        <BulbActor x={820} y={900} />
        <KeysOverlay stixX={340} headY={1560 - (STIX.ground - STIX.headCenter.y)} />
      </AbsoluteFill>
      <TapeOverlay k={1} since={t} />
    </ExtrasCuesContext.Provider>
  );
};

// Review stills for Phase 2.
export const BackgroundPreview: React.FC<BackgroundPreviewProps> = ({ view }) => {
  if (view === "shop") return <ShopPreview />;
  if (view === "school") return <SchoolPreview />;
  if (view === "phone-feed") return <PhoneFeedPreview />;
  if (view === "court") return <CourtPreview />;
  if (view === "tape") return <TapePreview />;
  if (view === "planets") {
    return (
      <SpaceBackdrop>
        <Jupiter x={540} y={640} size={780} />
        <Earth x={540} y={1460} size={440} />
      </SpaceBackdrop>
    );
  }
  // EP002 Neptune views (Stix + Bulb placed like in an episode: Stix left 340, Bulb right).
  if (view === "space-neptune") {
    return (
      <SpaceBackdrop>
        <Neptune x={540} y={420} size={560} spin={6} />
        <Stix x={340} y={1560} expression={{ eyes: "wide", mouth: "open", brows: "up" }} />
        <Bulb x={820} y={900} />
      </SpaceBackdrop>
    );
  }
  if (view === "neptune-day" || view === "neptune-night") {
    const night = view === "neptune-night";
    const time = night ? "night" : "day";
    return (
      <AbsoluteFill>
        <NeptuneCloudsBack time={time} drift={40} />
        <Stix
          x={340}
          y={NEPTUNE_CLOUDS.ground}
          expression={night ? { eyes: "wide", mouth: "open", brows: "worried" } : { eyes: "wide", mouth: "frown", brows: "worried" }}
        />
        <Bulb x={820} y={900} light={night ? "off" : "on"} />
        <NeptuneCloudsFront time={time} drift={40} />
      </AbsoluteFill>
    );
  }
  if (view === "fall-neptune-wind") return <WindFall />;
  if (view === "fall-neptune-wind-grid") {
    // 4 moments of one swing: centre → right end → centre → left end
    const frames = [0, WIND_SWING / 2, WIND_SWING, WIND_SWING * 1.5].map((f) => f + WIND_SWING * 2);
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        {frames.map((f, i) => (
          <div
            key={i}
            style={{ position: "absolute", width: 1080, height: 1920, overflow: "hidden", transform: `translate(${(i % 2) * 540 - 270}px, ${Math.floor(i / 2) * 960 - 480}px) scale(0.5)` }}
          >
            <Freeze frame={Math.round(f)}>
              <WindFall />
            </Freeze>
          </div>
        ))}
      </AbsoluteFill>
    );
  }
  if (view === "fall-neptune-day" || view === "fall-neptune-night") {
    const name = view === "fall-neptune-night" ? "neptune-night" : "neptune-day";
    return (
      <AbsoluteFill>
        <FallBack name={name} t={20} />
        <Stix
          x={540}
          y={1560}
          expression={{ eyes: "wide", mouth: "open", brows: "worried" }}
          pose={{ armL: { upper: 115, lower: 30, hand: "palm" }, armR: { upper: 115, lower: 30, hand: "palm" }, legL: { upper: 30, lower: -55 }, legR: { upper: 30, lower: -55 } }}
        />
        <FallFront name={name} t={20} avoidX={[310, 770]} />
      </AbsoluteFill>
    );
  }
  // EP003: snowy night + Santa hat + background extras, as in an episode (Stix left 340, Bulb right).
  if (view === "christmas") return <ChristmasPreview />;
  if (view === "earth-day" || view === "earth-night") {
    const t = view === "earth-night" ? "night" : "day";
    return (
      <AbsoluteFill>
        <EarthSurfaceBack time={t} />
        <Stix
          x={560}
          y={EARTH_SURFACE.ground}
          expression={{ eyes: "happy", mouth: "grin" }}
          pose={{ armR: { upper: 100, lower: 60, hand: "thumbsUp" } }}
        />
        <Bulb x={880} y={1000} light={t === "night" ? "off" : "on"} />
        <EarthSurfaceFront time={t} />
      </AbsoluteFill>
    );
  }
  const night = view === "clouds-night";
  const time = night ? "night" : "day";
  return (
    <AbsoluteFill>
      <JupiterCloudsBack time={time} />
      <Stix
        x={480}
        y={JUPITER_CLOUDS.ground}
        expression={night ? { eyes: "half", mouth: "frown", brows: "worried" } : undefined}
      />
      <Bulb x={860} y={980} light={night ? "off" : "on"} />
      <JupiterCloudsFront time={time} />
    </AbsoluteFill>
  );
};
