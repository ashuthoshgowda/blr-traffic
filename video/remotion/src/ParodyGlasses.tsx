import {AbsoluteFill, Sequence, Audio, OffthreadVideo, Img, staticFile,
        useCurrentFrame, useVideoConfig, interpolate, Easing, spring} from 'remotion';
import {INTER, COLORS} from './theme';
import SEG from './parody2_timeline.json';

const TEAM_COLOR: Record<string, string> = {
  BRAZIL: '#f7d117', ARGENTINA: '#75aadb', ENGLAND: '#e8112d',
  SPAIN: '#f1bf00', PORTUGAL: '#0c8a3e', ITALY: '#1f6fd6',
};
const GOAL_F: number = SEG.goalF;
const TOTAL: number = SEG.totalF;

// ---------- Meta-glasses HUD (global overlay) ----------
const HUD: React.FC = () => {
  const f = useCurrentFrame();
  const tot = Math.floor(f / 30);
  const timer = `${Math.floor(tot / 60)}:${(tot % 60).toString().padStart(2, '0')}`;
  const rec = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / 6));
  const bracket = (pos: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute', width: 52, height: 52, borderColor: 'rgba(255,255,255,0.85)', ...pos,
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* lens vignette */}
      <AbsoluteFill style={{boxShadow: 'inset 0 0 240px rgba(0,0,0,0.65)', borderRadius: 60}} />
      {/* viewfinder corner brackets */}
      <div style={bracket({top: 54, left: 44, borderTop: '5px solid', borderLeft: '5px solid', borderTopLeftRadius: 10})} />
      <div style={bracket({top: 54, right: 44, borderTop: '5px solid', borderRight: '5px solid', borderTopRightRadius: 10})} />
      <div style={bracket({bottom: 54, left: 44, borderBottom: '5px solid', borderLeft: '5px solid', borderBottomLeftRadius: 10})} />
      <div style={bracket({bottom: 54, right: 44, borderBottom: '5px solid', borderRight: '5px solid', borderBottomRightRadius: 10})} />
      {/* top bar */}
      <div style={{position: 'absolute', top: 70, left: 80, display: 'flex', alignItems: 'center', gap: 12,
                   fontFamily: INTER, fontWeight: 700, fontSize: 30, color: '#fff'}}>
        <div style={{width: 18, height: 18, borderRadius: 9, background: '#ff2d2d', opacity: rec,
                     boxShadow: '0 0 14px #ff2d2d'}} />
        REC <span style={{color: 'rgba(255,255,255,0.85)', marginLeft: 6}}>{timer}</span>
      </div>
      <div style={{position: 'absolute', top: 70, right: 80, fontFamily: INTER, fontWeight: 700, fontSize: 26,
                   color: 'rgba(255,255,255,0.9)', letterSpacing: 1}}>
        Ray-Ban | Hegde ▮▮▮
      </div>
    </AbsoluteFill>
  );
};

// grandson question caption (during 'q' segments)
const QCaption: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const e = spring({frame: f, fps: 30, config: {damping: 200, mass: 0.5}});
  return (
    <div style={{position: 'absolute', top: 150, left: 70, right: 70, textAlign: 'center', opacity: e,
                 transform: `translateY(${(1 - e) * -12}px)`}}>
      <div style={{display: 'inline-block', background: 'rgba(10,14,18,0.6)', backdropFilter: 'blur(10px)',
                   border: '1px solid rgba(255,255,255,0.16)', borderRadius: 999, padding: '16px 30px',
                   fontFamily: INTER, fontWeight: 700, fontSize: 38, color: '#fff'}}>
        <span style={{color: COLORS.cyan}}>Hegde:</span> {text}
      </div>
    </div>
  );
};

// Ajji answer subtitle + team chip
const ASub: React.FC<{text: string; team: string; span: number}> = ({text, team, span}) => {
  const f = useCurrentFrame();
  const up = interpolate(f, [3, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const out = interpolate(f, [span - 12, span - 2], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const col = TEAM_COLOR[team] ?? COLORS.teal;
  return (
    <>
      {team ? (
        <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: up}}>
          <div style={{display: 'inline-block'}}>
            <div style={{fontFamily: INTER, fontWeight: 900, fontSize: 60, letterSpacing: 3, color: '#fff',
                         textShadow: '0 2px 16px rgba(0,0,0,0.9)'}}>{team}</div>
            <div style={{height: 6, background: col, borderRadius: 4, marginTop: 8, boxShadow: `0 0 16px ${col}`}} />
          </div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 210, opacity: up * out,
                   transform: `translateY(${(1 - up) * 16}px)`, textAlign: 'center'}}>
        <div style={{fontFamily: INTER, fontWeight: 800, fontSize: 52, lineHeight: 1.25, color: '#fff',
                     textShadow: '0 2px 8px rgba(0,0,0,0.95), 0 4px 30px rgba(0,0,0,0.85)'}}>{text}</div>
      </div>
    </>
  );
};

const ScoreBug: React.FC = () => {
  const f = useCurrentFrame();
  const goal = f >= GOAL_F;
  const pop = goal ? interpolate(f, [GOAL_F, GOAL_F + 12], [1.4, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return (
    <div style={{position: 'absolute', top: 130, right: 80, transform: `scale(${pop})`,
                 background: goal ? '#e8112d' : 'rgba(8,12,16,0.7)', border: '1px solid rgba(255,255,255,0.18)',
                 borderRadius: 12, padding: '10px 18px', fontFamily: INTER, fontWeight: 900, fontSize: 30,
                 color: '#fff', letterSpacing: 1.2}}>
      {goal ? 'GOAL! 1–0' : '0–0'}
    </div>
  );
};

const KenBurns: React.FC<{span: number}> = ({span}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, span], [1.04, 1.12]);
  return (
    <AbsoluteFill>
      <Img src={staticFile('ajji/ajji3_closeup.png')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`}} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const e = spring({frame: f, fps: 30, config: {damping: 200}});
  return (
    <AbsoluteFill style={{background: '#0b0d10', alignItems: 'center', justifyContent: 'center', opacity: e}}>
      <div style={{textAlign: 'center', padding: 60}}>
        <div style={{fontFamily: INTER, fontWeight: 900, fontSize: 80, color: '#fff', lineHeight: 1.12}}>
          Ajji <span style={{color: '#e8112d'}}>♥</span><br />the World Cup.
        </div>
        <div style={{fontFamily: INTER, fontWeight: 600, fontSize: 36, color: COLORS.sub, marginTop: 30}}>
          (She will deny it.)
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ParodyGlasses: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {SEG.segments.map((s, i) => (
        <Sequence key={i} from={s.startF} durationInFrames={s.durF}>
          {s.type === 'q' ? (
            <>
              <KenBurns span={s.durF} />
              <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 30%, transparent 65%, rgba(0,0,0,0.7) 100%)'}} />
              <Audio src={staticFile(`audio/parody/${s.file}.mp3`)} />
              <QCaption text={s.qtext} />
            </>
          ) : (
            <>
              <OffthreadVideo src={staticFile(`lip/${s.clip}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, transparent 28%, transparent 62%, rgba(0,0,0,0.74) 100%)'}} />
              <ASub text={s.sub} team={s.team} span={s.durF} />
            </>
          )}
        </Sequence>
      ))}
      <ScoreBug />
      <HUD />
      <Sequence from={TOTAL} durationInFrames={75}><EndCard /></Sequence>
    </AbsoluteFill>
  );
};
