import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {CardShell} from './CardShell';
import {INTER, BEBAS, COLORS} from '../theme';
import data from '../data.json';

const W = 760, H = 300, PAD = 24;

export const FatalityRate: React.FC<{outAt: number}> = ({outAt}) => {
  const frame = useCurrentFrame();
  const series = data.fatalityRateSeries;
  const rates = series.map((d) => d.rate);
  const min = Math.min(...rates) - 1, max = Math.max(...rates) + 1;
  const pts = series.map((d, i) => {
    const x = PAD + (i / (series.length - 1)) * (W - 2 * PAD);
    const y = PAD + (1 - (d.rate - min) / (max - min)) * (H - 2 * PAD);
    return [x, y] as const;
  });
  const path = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const area = `${path} L${pts[pts.length - 1][0]},${H - PAD} L${pts[0][0]},${H - PAD} Z`;

  const LEN = 1600;
  const draw = interpolate(frame, [10, 55], [LEN, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const areaOp = interpolate(frame, [40, 60], [0, 0.18], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <CardShell outAt={outAt}>
      <div style={{fontFamily: BEBAS, color: COLORS.red, fontSize: 96, lineHeight: 0.95, letterSpacing: 2}}>
        1 IN 9 → 1 IN 5
      </div>
      <div style={{fontFamily: INTER, fontWeight: 600, color: COLORS.fg, fontSize: 30, textAlign: 'center', lineHeight: 1.3}}>
        Your odds of dying in a Bengaluru crash<br />nearly doubled since {data.yearStart}
      </div>
      <svg width={W} height={H} style={{marginTop: 10}}>
        <path d={area} fill={COLORS.red} opacity={areaOp} />
        <path d={path} fill="none" stroke={COLORS.red} strokeWidth={5} strokeLinecap="round"
          strokeLinejoin="round" strokeDasharray={LEN} strokeDashoffset={draw} />
      </svg>
    </CardShell>
  );
};
