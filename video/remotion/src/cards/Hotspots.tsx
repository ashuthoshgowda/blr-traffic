import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {CardShell} from './CardShell';
import {AnimatedNumber} from '../components/AnimatedNumber';
import {INTER, BEBAS, COLORS} from '../theme';
import data from '../data.json';

export const Hotspots: React.FC<{outAt: number}> = ({outAt}) => {
  const frame = useCurrentFrame();
  const maxPct = Math.max(...data.hotspots.map((h) => h.fatalPct));
  return (
    <CardShell outAt={outAt} align="flex-start">
      <div style={{fontFamily: BEBAS, color: COLORS.fg, fontSize: 76, lineHeight: 1, letterSpacing: 1}}>
        DEADLIEST SPOTS · 2025
      </div>
      <div style={{fontFamily: INTER, color: COLORS.sub, fontSize: 24, marginBottom: 10}}>
        share of crashes that kill
      </div>
      {data.hotspots.map((h, i) => {
        const delay = 8 + i * 6;
        const w = interpolate(frame - delay, [0, 24], [0, (h.fatalPct / maxPct) * 100], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
        });
        const op = interpolate(frame - delay, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={h.station} style={{width: '100%', opacity: op, marginBottom: 14}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <span style={{fontFamily: INTER, fontWeight: 700, color: COLORS.fg, fontSize: 32}}>{h.station}</span>
              <span style={{fontFamily: BEBAS, color: COLORS.red, fontSize: 44}}>
                <AnimatedNumber to={h.fatalPct} suffix="%" delay={delay} duration={24} />
              </span>
            </div>
            <div style={{height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 6, marginTop: 6}}>
              <div style={{height: '100%', width: `${w}%`, background: COLORS.red, borderRadius: 6}} />
            </div>
          </div>
        );
      })}
      <div style={{fontFamily: INTER, color: COLORS.amber, fontSize: 26, marginTop: 8}}>
        Not the centre — the fast outer edges.
      </div>
    </CardShell>
  );
};
