import {Composition} from 'remotion';
import {LakeVideo} from './LakeVideo';
import {ParodyVideo} from './ParodyVideo';
import {ParodyGlasses} from './ParodyGlasses';
import TL from './timeline.json';
import PTL from './parody_timeline.json';
import PTL2 from './parody2_timeline.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="LakeVideo"
        component={LakeVideo}
        durationInFrames={Math.round(TL.totalDur * TL.fps) + 6}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="ParodyVideo"
        component={ParodyVideo}
        durationInFrames={PTL.totalF + 75}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ParodyGlasses"
        component={ParodyGlasses}
        durationInFrames={PTL2.totalF + 75}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
