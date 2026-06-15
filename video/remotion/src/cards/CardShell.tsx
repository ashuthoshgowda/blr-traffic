import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {COLORS} from '../theme';

/** Frosted card container with a spring entrance + fade-out near the end. */
export const CardShell: React.FC<{children: React.ReactNode; outAt: number; align?: 'center' | 'flex-start'}> = ({
  children, outAt, align = 'center',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 200, mass: 0.7}});
  const scale = interpolate(enter, [0, 1], [0.92, 1]);
  const out = interpolate(frame, [outAt, outAt + 12], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{
      position: 'absolute', left: 70, right: 70, top: '50%',
      transform: `translateY(-50%) scale(${scale})`, opacity: enter * out,
      background: COLORS.cardBg, border: `1px solid ${COLORS.stroke}`, borderRadius: 28,
      padding: '56px 52px', backdropFilter: 'blur(14px)',
      display: 'flex', flexDirection: 'column', alignItems: align, gap: 18,
      boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
    }}>
      {children}
    </div>
  );
};
