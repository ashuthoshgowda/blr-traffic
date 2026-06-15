import {AbsoluteFill, Sequence, Audio, OffthreadVideo, staticFile,
        useCurrentFrame, useVideoConfig, interpolate, Easing, spring} from 'remotion';
import {INTER, COLORS} from './theme';
import TL from './parody_timeline.json';

const NATIVE = 10.04; // sec, all final clips
const TEAM_COLOR: Record<string, string> = {
  BRAZIL: '#f7d117', ARGENTINA: '#75aadb', ENGLAND: '#e8112d',
  SPAIN: '#f1bf00', PORTUGAL: '#0c8a3e', ITALY: '#1f6fd6',
};
const GOAL_START = TL.beats.find((b) => b.key === 'twist_goal')!.startF;

// bold subtitle on a scrim
const Sub: React.FC<{text: string; span: number}> = ({text, span}) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [3, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const out = interpolate(f, [span - 12, span - 2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 56, right: 56, bottom: 230, opacity: up * out,
                 transform: `translateY(${(1 - up) * 18}px)`, textAlign: 'center'}}>
      <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 54, lineHeight: 1.25, color: '#fff',
                   letterSpacing: 0.2, textShadow: '0 2px 8px rgba(0,0,0,0.95), 0 4px 30px rgba(0,0,0,0.85)'}}>
        {text}
      </div>
    </div>
  );
};

// team chip (top)
const TeamChip: React.FC<{team: string}> = ({team}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const e = spring({frame: f, fps, config: {damping: 200, mass: 0.6}});
  const col = TEAM_COLOR[team] ?? COLORS.teal;
  return (
    <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center',
                 opacity: e, transform: `translateY(${(1 - e) * -14}px)`}}>
      <div style={{display: 'inline-block'}}>
        <div style={{fontFamily: INTER, fontWeight: 900, fontSize: 64, letterSpacing: 3, color: '#fff',
                     textShadow: '0 2px 16px rgba(0,0,0,0.9)'}}>{team}</div>
        <div style={{height: 7, width: '100%', background: col, borderRadius: 4, marginTop: 8,
                     boxShadow: `0 0 18px ${col}`}} />
      </div>
    </div>
  );
};

// score bug top-right: 0–0, flips to GOAL! (top-level → reads GLOBAL frame)
const ScoreBug: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= TL.totalF) return null; // hide on end card
  const goal = f >= GOAL_START + 18;
  const pop = goal ? interpolate(f, [GOAL_START + 18, GOAL_START + 30], [1.4, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', top: 60, right: 48, transform: `scale(${pop})`,
                 background: goal ? '#e8112d' : 'rgba(8,12,16,0.7)', border: '1px solid rgba(255,255,255,0.18)',
                 borderRadius: 12, padding: '12px 20px', backdropFilter: 'blur(8px)',
                 fontFamily: INTER, fontWeight: 900, fontSize: 34, color: '#fff', letterSpacing: 1.5}}>
      {goal ? 'GOAL! 1–0' : '0–0'}
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const e = spring({frame: f, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill style={{background: '#0b0d10', alignItems: 'center', justifyContent: 'center', opacity: e}}>
      <div style={{textAlign: 'center', padding: 60}}>
        <div style={{fontFamily: INTER, fontWeight: 900, fontSize: 72, color: '#fff', lineHeight: 1.15}}>
          Ajji <span style={{color: '#e8112d'}}>♥</span><br />the World Cup.
        </div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 34, color: COLORS.sub, marginTop: 28}}>
          (She will deny it.)
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ParodyVideo: React.FC = () => {
  const endStart = TL.totalF;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {TL.beats.map((b, i) => {
        const beatSec = b.durF / TL.fps;
        const playbackRate = Math.min(1, NATIVE / beatSec);
        return (
          <Sequence key={i} from={b.startF} durationInFrames={b.durF}>
            <OffthreadVideo src={staticFile(`pclips/${b.clip}.mp4`)} playbackRate={playbackRate}
                            style={{width: '100%', height: '100%', objectFit: 'cover'}} muted />
            <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 22%, transparent 60%, rgba(0,0,0,0.78) 100%)'}} />
            {b.team ? <TeamChip team={b.team} /> : null}
            <Sub text={b.sub} span={b.durF} />
          </Sequence>
        );
      })}
      <ScoreBug />
      <Sequence from={endStart} durationInFrames={75}><EndCard /></Sequence>
      <Audio src={staticFile('audio/parody/parody_vo.mp3')} />
    </AbsoluteFill>
  );
};
