import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Html5Audio, Sequence } from "remotion";
import { EARTH_SURFACE, EarthSurfaceBack, EarthSurfaceFront } from "../../backgrounds/earth/EarthSurface";
import { Beat, BulbActor, StixActor } from "../../animations/Actors";
import { Subtitles } from "../../subtitles/Subtitles";
import { buildTimeline, loadEpisodeLines, TimedLine } from "../episodeAudio";

// Phase 5 review clip: the voice test lines with lip-sync + subtitles.
// Data comes from public/episodes/<episode>/ (written by `npm run voice`).

export type LipSyncTestProps = {
  episode: string;
  timeline: TimedLine[];
  /** red overlay on the parts of the screen the Shorts app covers */
  showSafeArea: boolean;
};

export const calculateLipSyncMetadata: CalculateMetadataFunction<LipSyncTestProps> = async ({ props }) => {
  const fps = 30;
  const lines = await loadEpisodeLines(props.episode);
  const { timeline, durationInFrames } = buildTimeline(props.episode, lines, fps);
  return { durationInFrames, fps, props: { ...props, timeline } };
};

const STIX_X = 360;
const BULB_POS = { x: 820, y: 900 };

/** Simple reactions keyed off the lines, so the test looks alive. */
const beatsFor = (timeline: TimedLine[]) => {
  const stix: Beat[] = [{ at: 0, emotion: "neutral" }];
  const bulb: Beat[] = [{ at: 0, emotion: "neutral" }];
  for (const l of timeline) {
    if (l.character === "stix") {
      stix.push({ at: l.from, emotion: "shocked" });
    } else if (l.character === "bulb") {
      stix.push({ at: l.from + 4, emotion: "worried" });
      stix.push({ at: l.from + l.durationInFrames + 2, emotion: "angry" });
    } else {
      stix.push({ at: l.from, emotion: "neutral" });
      bulb.push({ at: l.from, emotion: "neutral" });
    }
  }
  return { stix, bulb };
};

const SafeArea: React.FC = () => {
  const zone = { position: "absolute" as const, background: "rgba(255,0,0,0.28)", border: "4px dashed red" };
  return (
    <AbsoluteFill>
      <div style={{ ...zone, left: 0, right: 0, top: 0, height: 150 }} />
      <div style={{ ...zone, left: 0, right: 0, top: 1500, bottom: 0 }} />
      <div style={{ ...zone, left: 940, right: 0, top: 860, height: 640 }} />
    </AbsoluteFill>
  );
};

export const LipSyncTest: React.FC<LipSyncTestProps> = ({ timeline, showSafeArea }) => {
  const beats = React.useMemo(() => beatsFor(timeline), [timeline]);
  const speech = { timeline };
  return (
    <AbsoluteFill>
      <EarthSurfaceBack time="day" />
      <StixActor x={STIX_X} y={EARTH_SURFACE.ground} beats={beats.stix} speech={speech} />
      <BulbActor x={BULB_POS.x} y={BULB_POS.y} beats={beats.bulb} speech={speech} />
      <EarthSurfaceFront time="day" />
      <Subtitles timeline={timeline} />
      {timeline.map((l) => (
        <Sequence key={l.index} from={l.from} durationInFrames={l.durationInFrames} layout="none">
          <Html5Audio src={l.src} />
        </Sequence>
      ))}
      {showSafeArea && <SafeArea />}
    </AbsoluteFill>
  );
};
