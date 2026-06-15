import {AbsoluteFill, Sequence, Audio, staticFile} from 'remotion';
import {COLORS} from './theme';
import {Shot} from './components/Shot';
import {Caption} from './components/Caption';
import {Paradox} from './cards/Paradox';
import {FatalityRate} from './cards/FatalityRate';
import {Cameras} from './cards/Cameras';
import {Hotspots} from './cards/Hotspots';

export type Props = {
  useClips: boolean;   // true once public/clips/shot{1..5}.mp4 exist
  voiceover: boolean;  // true once public/audio/vo.mp3 exists
  music: boolean;      // true once public/audio/music.mp3 exists
};

// 30fps. Boundaries aligned to the ElevenLabs voiceover word-timestamps -> ~39.8s.
const S = [
  {from: 0,   dur: 201, clip: 'shot1.mp4', label: 'HOOK\nAERIAL',   tint: COLORS.cyan,
   caption: 'Bengaluru’s roads got 42% safer since 2007. So why hasn’t the death toll dropped?'},
  {from: 201, dur: 186, clip: 'shot2.mp4', label: 'CRASH\nAFTERMATH', tint: COLORS.red,
   caption: 'In 2007, 1 in 9 crashes was fatal. Today it’s 1 in 5.'},
  {from: 387, dur: 200, clip: 'shot3.mp4', label: 'EMPTY\nSPEED',    tint: COLORS.amber,
   caption: 'COVID emptied the roads — and they never filled back up. Emptier roads mean faster cars.'},
  {from: 587, dur: 322, clip: 'shot4.mp4', label: 'TRAFFIC\nCAMERA', tint: COLORS.amber,
   caption: '9 of 10 tickets are now automated. They catch helmets — but a camera can’t catch a drunk driver.'},
  {from: 909, dur: 284, clip: 'shot5.mp4', label: 'NIGHT\nEXPRESSWAY', tint: COLORS.red,
   caption: 'The dying isn’t in the centre. It’s on the fast edges. Follow for what the data says about your city.'},
];

export const TrafficVideo: React.FC<Props> = ({useClips, voiceover, music}) => {
  return (
    <AbsoluteFill style={{backgroundColor: COLORS.bg}}>
      {S.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur}>
          <Shot clip={useClips ? s.clip : undefined} label={s.label} tint={s.tint} />
          {/* subtle vignette for legibility */}
          <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
          <Caption text={s.caption} />
        </Sequence>
      ))}

      {/* Animated data cards, timed to their (voice-aligned) shots */}
      <Sequence from={36}  durationInFrames={162}><Paradox outAt={150} /></Sequence>
      <Sequence from={219} durationInFrames={165}><FatalityRate outAt={150} /></Sequence>
      <Sequence from={602} durationInFrames={304}><Cameras outAt={288} /></Sequence>
      <Sequence from={921} durationInFrames={270}><Hotspots outAt={250} /></Sequence>

      {voiceover && <Audio src={staticFile('audio/vo.mp3')} />}
      {music && <Audio src={staticFile('audio/music.mp3')} volume={0.15} />}
    </AbsoluteFill>
  );
};
