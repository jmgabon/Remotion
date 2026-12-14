import { Composition } from "remotion";
import { Blank } from "./Blank";
import { StixPreview } from "./characters/previews/StixPreview";
import { CastPreview } from "./characters/previews/CastPreview";
import { BackgroundPreview, BackgroundPreviewProps } from "./backgrounds/previews/BackgroundPreview";
import { AnimationTest } from "./animations/previews/AnimationTest";
import { calculateEpisodeMetadata, Episode } from "./episodes/Episode";
import { calculateLipSyncMetadata, LipSyncTest } from "./voice/previews/LipSyncTest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Blank"
        component={Blank}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="StixPreview"
        component={StixPreview}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ view: "full" as const }}
      />
      <Composition
        id="CastPreview"
        component={CastPreview}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ view: "lineup" as const }}
      />
      <Composition
        id="BackgroundPreview"
        component={BackgroundPreview}
        durationInFrames={330}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ view: "planets" as BackgroundPreviewProps["view"] }}
      />
      <Composition
        id="AnimationTest"
        component={AnimationTest}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LipSyncTest"
        component={LipSyncTest}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ episode: "ep000-voice-test", timeline: [], showSafeArea: false }}
        calculateMetadata={calculateLipSyncMetadata}
      />
      <Composition
        id="Episode"
        component={Episode}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ episode: "ep000-voice-test", script: null, timeline: [] }}
        calculateMetadata={calculateEpisodeMetadata}
      />
    </>
  );
};
