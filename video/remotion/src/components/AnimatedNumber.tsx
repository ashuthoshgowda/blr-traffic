import {interpolate, useCurrentFrame, Easing} from 'remotion';

type Props = {
  from?: number;
  to: number;
  /** frames over which the count-up runs */
  duration?: number;
  delay?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** thousands separators (e.g. 3,000,000) */
  group?: boolean;
};

export const AnimatedNumber: React.FC<Props> = ({
  from = 0, to, duration = 35, delay = 0, decimals = 0, prefix = '', suffix = '', group = false,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame - delay, [0, duration], [from, to], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  let txt = v.toFixed(decimals);
  if (group) txt = Number(txt).toLocaleString('en-US');
  return <>{prefix}{txt}{suffix}</>;
};
