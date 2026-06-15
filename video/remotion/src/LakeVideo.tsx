import {AbsoluteFill, Sequence, Audio, OffthreadVideo, staticFile,
        useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {INTER, COLORS} from './theme';
import {AnimatedNumber} from './components/AnimatedNumber';
import TL from './timeline.json';

const TEAL = COLORS.teal;

// Shot boundaries derived from the VO beat timeline (timeline.json).
const STARTS = TL.beats.map((b) => b.startF);
const TOTAL = Math.round(TL.totalDur * TL.fps) + 6;
const SPANS = STARTS.map((s, i) => (i < STARTS.length - 1 ? STARTS[i + 1] : TOTAL) - s);

type Data = {num?: number; prefix?: string; suffix?: string; decimals?: number; label: string};
const SHOTS: {clip: string; native: number; caption: string; data: Data | null}[] = [
  {clip: 'shot1.mp4', native: 5,  caption: 'Every Bengaluru kid grew up near a lake.\nWe’ve been draining them dry.',
   data: {num: 186.7, suffix: '%', decimals: 1, label: 'Groundwater pumped vs. recharge · CGWB 2024'}},
  {clip: 'shot2.mp4', native: 10, caption: 'So the city started giving water back.',
   data: {num: 775, prefix: '+', suffix: 'M L/day', label: 'Fresh Cauvery water · Stage V, 2024'}},
  {clip: 'shot3.mp4', native: 5,  caption: 'And it’s working.',
   data: {num: 73, prefix: '+', suffix: '%', label: 'Groundwater recovery · KC Valley, IISc'}},
  {clip: 'shot4.mp4', native: 5,  caption: 'Lakes everyone wrote off — alive again.\nBrought back by the people who live around them.',
   data: {label: 'Kaikondrahalli · Jakkur · Puttenahalli'}},
  {clip: 'shot5.mp4', native: 5,  caption: 'The crisis is real. But so is the comeback.\nAnd a lot of it… is us.',
   data: null},
];

// ---- bold lower-third caption with scrim --------------------------------
const Caption: React.FC<{text: string; span: number}> = ({text, span}) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [4, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const out = interpolate(f, [span - 16, span - 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rule = interpolate(f, [8, 28], [0, 80], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const shadow = '0 2px 8px rgba(0,0,0,0.95), 0 4px 28px rgba(0,0,0,0.85)';
  return (
    <div style={{position: 'absolute', left: 64, right: 64, bottom: 96, opacity: up * out,
                 transform: `translateY(${(1 - up) * 16}px)`, textAlign: 'center'}}>
      <div style={{height: 4, width: rule, background: TEAL, margin: '0 auto 22px', borderRadius: 2,
                   boxShadow: '0 0 16px rgba(47,227,184,0.6)'}} />
      <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 48, lineHeight: 1.28, color: '#fff',
                   whiteSpace: 'pre-line', letterSpacing: 0.2, textShadow: shadow}}>
        {text}
      </div>
    </div>
  );
};

// ---- data callout on dark glass panel (top-left) ------------------------
const DataChip: React.FC<{d: Data; span: number}> = ({d, span}) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [6, 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const out = interpolate(f, [span - 18, span - 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 64, top: 96, opacity: inn * out,
                 transform: `translateY(${(1 - inn) * 10}px)`, display: 'flex', gap: 20,
                 background: 'rgba(8,14,16,0.62)', backdropFilter: 'blur(14px)',
                 border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, padding: '24px 30px',
                 boxShadow: '0 20px 50px rgba(0,0,0,0.45)'}}>
      <div style={{width: 5, background: TEAL, borderRadius: 3, boxShadow: '0 0 16px rgba(47,227,184,0.6)'}} />
      <div>
        {d.num != null && (
          <div style={{fontFamily: INTER, fontWeight: 700, fontSize: 104, lineHeight: 0.92, color: '#fff', letterSpacing: -1}}>
            {d.prefix ?? ''}<AnimatedNumber to={d.num} decimals={d.decimals ?? 0} />
            <span style={{fontSize: 44, fontWeight: 600}}>{d.suffix ?? ''}</span>
          </div>
        )}
        <div style={{fontFamily: INTER, fontWeight: 700, fontSize: d.num != null ? 23 : 32,
                     color: d.num != null ? TEAL : '#fff',
                     letterSpacing: 1.4, textTransform: 'uppercase', marginTop: d.num != null ? 12 : 0, maxWidth: 540}}>
          {d.label}
        </div>
      </div>
    </div>
  );
};

export const LakeVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SHOTS.map((s, i) => {
        const span = SPANS[i];
        const playbackRate = (s.native * TL.fps) / span;   // slow clip to fill its beat
        return (
          <Sequence key={i} from={STARTS[i]} durationInFrames={span}>
            <OffthreadVideo src={staticFile(`clips_lake/${s.clip}`)} playbackRate={playbackRate}
                            style={{width: '100%', height: '100%', objectFit: 'cover'}} muted />
            {/* unifying grade: gentle warm + vignette so all shots match */}
            <AbsoluteFill style={{background: 'radial-gradient(125% 95% at 50% 42%, transparent 52%, rgba(0,0,0,0.55) 100%)'}} />
            <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,180,90,0.05), rgba(20,60,70,0.10))', mixBlendMode: 'soft-light'}} />
            {/* bottom scrim for caption legibility */}
            <AbsoluteFill style={{background: 'linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.72) 100%)'}} />
            {s.data && <DataChip d={s.data} span={span} />}
            <Caption text={s.caption} span={span} />
          </Sequence>
        );
      })}
      <Audio src={staticFile('audio/vo.mp3')} />
    </AbsoluteFill>
  );
};
