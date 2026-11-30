import { rects } from './Px.jsx';

const TONES = ['#f4cfad', '#dba97f', '#b97c53', '#8c5a3b'];
const HAIR = ['#2b2320', '#6b4226', '#b9863f', '#7a7a78'];
const WEAR = ['#d6452b', '#2b7fa3', '#7a55a6', '#e08a3c', '#4a8f6a'];
const BODY = [
  '....KKKKKKKK....', '...KHHHHHHHHK...', '..KHHHHHHHHHHK..', '..KHHHHHHHHHHK..', '..KHHSSSSSSHHK..', '..KHSSSSSSSSHK..', '..KSSSSSSSSSSK..', '..KSSSSSSSSSSK..',
  '..KSSSSSSSSSSK..', '..KSSSSSSSSSSK..', '...KSSSSSSSSK...', '....KKSSSSKK....', '...KWWWSSWWWK...', '..KWWWWWWWWWWK..', '.KWWWWWWWWWWWWK.', '.KSKWWWWWWWWKSK.',
  '.KSKWWWWWWWWKSK.', '..KKWWWWWWWWKK..', '...KPPPPPPPPK...', '...KPPPKKPPPK...', '...KPPK..KPPK...', '...KBBK..KBBK...',
];
// Each mood is a list of extra pixels: [x, y, width, height, colour]
const E = '#14201a';
const FACES = {
  idle: [[5, 6, 1, 2, E], [10, 6, 1, 2, E], [7, 9, 2, 1, '#a8452f']],
  happy: [[5, 6, 1, 2, E], [10, 6, 1, 2, E], [4, 8, 1, 1, '#f0907a'], [11, 8, 1, 1, '#f0907a'], [6, 9, 4, 1, '#fff'], [7, 10, 2, 1, '#a8452f']],
  impatient: [[4, 5, 2, 1, E], [10, 5, 2, 1, E], [5, 7, 1, 1, E], [10, 7, 1, 1, E], [6, 9, 4, 1, '#a8452f'], [14, 3, 1, 3, '#5fb5e0']],
  angry: [[4, 5, 1, 1, E], [5, 6, 1, 1, E], [11, 5, 1, 1, E], [10, 6, 1, 1, E], [5, 7, 1, 1, E], [10, 7, 1, 1, E], [7, 9, 2, 1, '#a8452f'], [6, 10, 1, 1, '#a8452f'], [9, 10, 1, 1, '#a8452f']],
  worried: [[5, 5, 1, 1, E], [10, 5, 1, 1, E], [5, 7, 1, 1, E], [10, 7, 1, 1, E], [7, 9, 2, 1, '#a8452f']],
};
const box = ([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={c} />;

export function Person({ name, mood = 'idle', phone = false, golden = false, uniform = false, className = '' }) {
  const h = [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const hair = HAIR[(h >>> 3) % 4];
  const colors = { H: hair, S: TONES[h % 4], W: uniform ? '#177a43' : golden ? '#ffb930' : WEAR[(h >>> 5) % 5], P: uniform ? '#0e4d2a' : '#34424a', B: '#14201a' };
  const long = (h >>> 7) % 2 === 0;
  return (
    <svg className={`person ${mood} ${className}`} viewBox="0 -4 16 27" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="2" y="22" width="12" height="1" fill="#14201a" opacity=".18" />
      {rects(BODY, colors)}
      {long && !uniform && [[1, 4, 2, 9, hair], [13, 4, 2, 9, hair]].map(box)}
      {(FACES[mood] ?? FACES.idle).map(box)}
      {uniform && [[3, 1, 10, 2, '#177a43'], [2, 3, 12, 1, '#0e4d2a'], [7, 1, 2, 1, '#ffb930'], [7, 13, 2, 3, '#ffb930'], [5, 15, 2, 1, '#c6f36b']].map(box)}
      {golden && [[3, -3, 1, 3, '#ffb930'], [7, -4, 2, 4, '#ffb930'], [12, -3, 1, 3, '#ffb930'], [3, -1, 10, 2, '#ffb930'], [5, 0, 1, 1, '#d6452b'], [10, 0, 1, 1, '#d6452b']].map(box)}
      {phone && [[13, 5, 2, 6, '#14201a'], [12, 5, 1, 1, '#14201a'], [12, 10, 1, 1, '#14201a']].map(box)}
    </svg>
  );
}

const COLORS = ['#177a43', '#ffb930', '#c6f36b', '#7cc4dd', '#ff7a2f'];
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % 5], animationDelay: `${(i * 53) % 500}ms` }} />)}
    </div>
  );
}
