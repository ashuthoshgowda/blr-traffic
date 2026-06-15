import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadBebas} from '@remotion/google-fonts/BebasNeue';

export const {fontFamily: INTER} = loadInter();
export const {fontFamily: BEBAS} = loadBebas();

export const COLORS = {
  bg: '#0d0f14',
  fg: '#f5f5f5',
  sub: '#9aa0aa',
  red: '#ff3b30',
  amber: '#ffb000',
  cyan: '#34c8ff',
  teal: '#2fe3b8',      // lake-story accent
  cardBg: 'rgba(13,15,20,0.82)',
  stroke: 'rgba(255,255,255,0.08)',
};

export const FPS = 30;
