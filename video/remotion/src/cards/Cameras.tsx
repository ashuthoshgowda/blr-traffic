import {CardShell} from './CardShell';
import {AnimatedNumber} from '../components/AnimatedNumber';
import {INTER, BEBAS, COLORS} from '../theme';
import data from '../data.json';

export const Cameras: React.FC<{outAt: number}> = ({outAt}) => (
  <CardShell outAt={outAt}>
    <div style={{fontFamily: INTER, fontWeight: 700, color: COLORS.sub, fontSize: 26, letterSpacing: 2}}>
      TRAFFIC TICKETS, NOW AUTOMATED
    </div>
    <div style={{fontFamily: BEBAS, color: COLORS.amber, fontSize: 124, lineHeight: 1}}>
      <AnimatedNumber to={data.enforcementAutomatedStart} suffix="%" duration={12} /> →{' '}
      <AnimatedNumber to={data.enforcementAutomatedEnd} suffix="%+" delay={14} duration={26} />
    </div>
    <div style={{fontFamily: INTER, fontWeight: 600, color: COLORS.fg, fontSize: 30, textAlign: 'center'}}>
      <span style={{fontFamily: BEBAS, fontSize: 64, color: COLORS.fg}}>
        <AnimatedNumber to={data.helmetFinesPerYear} group delay={20} duration={30} />+
      </span>
      <br />no-helmet fines a year
    </div>
    <div style={{fontFamily: INTER, fontWeight: 700, color: COLORS.red, fontSize: 38, textAlign: 'center', marginTop: 6}}>
      Drunk-driving cases? <AnimatedNumber to={data.drunkDrivingPctChange} suffix="%" delay={30} />
    </div>
    <div style={{fontFamily: INTER, color: COLORS.sub, fontSize: 26}}>A camera can’t smell alcohol.</div>
  </CardShell>
);
