import {useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import {INTER, COLORS} from '../theme';

/** Lower-third caption that mirrors the voiceover line. */
export const Caption: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 200}});
  const y = interpolate(enter, [0, 1], [40, 0]);
  return (
    <div style={{
      position: 'absolute', bottom: 90, left: 60, right: 60,
      transform: `translateY(${y}px)`, opacity: enter,
      fontFamily: INTER, fontWeight: 700, fontSize: 40, lineHeight: 1.25,
      color: COLORS.fg, textAlign: 'center',
      textShadow: '0 2px 18px rgba(0,0,0,0.85)',
    }}>
      {text}
    </div>
  );
};
