import {CardShell} from './CardShell';
import {AnimatedNumber} from '../components/AnimatedNumber';
import {INTER, BEBAS, COLORS} from '../theme';
import data from '../data.json';

export const Paradox: React.FC<{outAt: number}> = ({outAt}) => (
  <CardShell outAt={outAt}>
    <div style={{fontFamily: INTER, fontWeight: 700, color: COLORS.sub, fontSize: 26, letterSpacing: 2}}>
      BENGALURU ROADS · {data.yearStart} → {data.yearEnd}
    </div>
    <div style={{display: 'flex', gap: 70, marginTop: 8}}>
      {[
        {label: 'CRASHES', val: data.crashesPctChange, color: COLORS.cyan},
        {label: 'DEATHS', val: data.killedPctChange, color: COLORS.red},
      ].map((s) => (
        <div key={s.label} style={{textAlign: 'center'}}>
          <div style={{fontFamily: INTER, fontWeight: 600, color: COLORS.fg, fontSize: 30}}>{s.label}</div>
          <div style={{fontFamily: BEBAS, color: s.color, fontSize: 132, lineHeight: 1}}>
            <AnimatedNumber to={s.val} suffix="%" />
          </div>
        </div>
      ))}
    </div>
    <div style={{fontFamily: INTER, fontWeight: 700, color: COLORS.fg, fontSize: 36, textAlign: 'center', lineHeight: 1.3, marginTop: 6}}>
      Far fewer crashes.<br />Almost the same number of deaths.
    </div>
  </CardShell>
);
