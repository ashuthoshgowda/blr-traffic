import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {COLORS, BEBAS} from '../theme';

type Props = {
  /** file under public/clips, e.g. "shot1.mp4". If absent, shows an animated placeholder. */
  clip?: string;
  label: string;          // placeholder caption
  tint: string;           // placeholder accent
};

/**
 * Background for a shot. Renders the Higgsfield clip when present in public/clips,
 * otherwise a slow-moving gradient placeholder so the comp previews before clips exist.
 */
export const Shot: React.FC<Props> = ({clip, label, tint}) => {
  const frame = useCurrentFrame();
  if (clip) {
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile(`clips/${clip}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} muted />
      </AbsoluteFill>
    );
  }
  const drift = interpolate(frame, [0, 240], [0, 30]);
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(120% 120% at ${30 + drift}% ${40 + drift / 2}%, ${tint}22 0%, ${COLORS.bg} 60%)`,
      alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        fontFamily: BEBAS, color: 'rgba(255,255,255,0.10)', fontSize: 120,
        letterSpacing: 4, textAlign: 'center', lineHeight: 1.05,
      }}>
        {label}
      </div>
      <div style={{position: 'absolute', bottom: 60, color: 'rgba(255,255,255,0.18)', fontSize: 24}}>
        ▲ Higgsfield clip drops in here
      </div>
    </AbsoluteFill>
  );
};
