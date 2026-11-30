// Original pixel art, drawn as small text grids and rendered as crisp SVG squares.
export const INK = '#14201a';
const COLORS = {
  K: INK, G: '#177a43', L: '#c6f36b', A: '#ffb930', W: '#ffffff', R: '#d6452b', B: '#7cc4dd', Y: '#a5b5ab',
  N: '#8a5a2b', D: '#0e4d2a', O: '#ff7a2f', C: 'currentColor',
};
export const GRIDS = {
  towel: ['............', '.KKKKKKKKKK.', '.KWWWWWWWWK.', '.KBBBBBBBBK.', '.KWWWWWWWWK.', '.KWWWWWWWWK.', '.KBBBBBBBBK.', '.KWWWWWWWWK.', '.KWWWWWWWWK.', '.KKKKKKKKKK.', '..K.K.KK.K..', '............'],
  key: ['............', '..KKKK......', '.KAAAAK.....', 'KAAKKAAK....', 'KAK..KAKKKKK', 'KAK..KAAAAAK', 'KAAKKAAKAKAK', '.KAAAAK.KAKK', '..KKKK..KKK.', '............', '............', '............'],
  umbrella: ['.....KK.....', '...KKRRKK...', '..KRRRRRRK..', '.KRRRRRRRRK.', 'KRRWRRRRWRRK', 'KRWWWRRWWWRK', 'KKK.KKKK.KKK', '.....KK.....', '.....KK.....', '.....KK..K..', '.....KK..K..', '......KKK...'],
  coffee: ['...Y..Y.....', '....Y..Y....', '...Y..Y.....', '............', '.KKKKKKKK...', '.KNNNNNNKKK.', '.KWWWWWWK.K.', '.KWWWWWWK.K.', '.KWWWWWWKKK.', '.KWWWWWWK...', '..KKKKKK....', 'KKKKKKKKKK..'],
  map: ['............', 'KKKKKKKKKKKK', 'KGGGKWWWKGGK', 'KGGGKWRWKGGK', 'KGWWKWWWKWGK', 'KGWGKWGWKWGK', 'KWWGKWGGKWWK', 'KGGGKWWGKGWK', 'KGGGKWWWKGGK', 'KKKKKKKKKKKK', '............', '............'],
  taxi: ['....KKKK....', '....KAAK....', '..KKKKKKKK..', '.KBBBKKBBBK.', '.KBBBKKBBBK.', 'KKKKKKKKKKKK', 'KAAAAAAAAAAK', 'KAWAAKKAAWAK', 'KAAAAAAAAAAK', 'KKKKKKKKKKKK', '.KYK....KYK.', '..K......K..'],
  repair: ['.KKK...KKK..', '.KYK...KYK..', '.KYK...KYK..', '.KYYKKKYYK..', '..KYYYYYK...', '...KYYYK....', '...KYYYK....', '...KYYYK....', '...KYYYK....', '...KYKYK....', '...KYYYK....', '....KKK.....'],
  receipt: ['..KKKKKKKK..', '..KWWWWWWK..', '..KWGGGGWK..', '..KWWWWWWK..', '..KWYYYYWK..', '..KWWWWWWK..', '..KWYYWGWK..', '..KWWWWWWK..', '..KWYYYYWK..', '..KWWWWWWK..', '..KWKWKWKK..', '..K.K.K.K...'],
  gift: ['..KKK..KKK..', '.KRRRKKRRRK.', '.KRKRRRRKRK.', 'KKKKKKKKKKKK', 'KLLLLRRLLLLK', 'KLLLLRRLLLLK', 'KKKKKKKKKKKK', '.KGGGRRGGGK.', '.KGGGRRGGGK.', '.KGGGRRGGGK.', '.KGGGRRGGGK.', '.KKKKKKKKKK.'],
  star: ['.....KK.....', '....KAAK....', '....KAAK....', 'KKKKAAAAKKKK', 'KAAAAAAAAAAK', '.KAAAAAAAAK.', '..KAAAAAAK..', '..KAAAAAAK..', '.KAAAKKAAAK.', '.KAAK..KAAK.', '.KKK....KKK.', '............'],
  starOff: ['.....YY.....', '....Y..Y....', '....Y..Y....', 'YYYY....YYYY', 'Y..........Y', '.Y........Y.', '..Y......Y..', '..Y......Y..', '.Y...YY...Y.', '.Y..Y..Y..Y.', '.YYY....YYY.', '............'],
  fire: ['.....K......', '....KRK.....', '....KRRK....', '...KRRRK.K..', '..KRRARKKRK.', '.KRRAARRRRK.', '.KRAAAARARK.', '.KRAALAAARK.', '.KRALLLAARK.', '..KRALLARK..', '...KRRRRK...', '....KKKK....'],
  crown: ['............', 'K....KK....K', 'KK..KAAK..KK', 'KAKKAAAAKKAK', 'KAAAAAAAAAAK', 'KAAAAAAAAAAK', 'KAARAAGAARAK', 'KAAAAAAAAAAK', 'KKKKKKKKKKKK', '............', '............', '............'],
  bed: ['............', 'K...........', 'K.KKKK......', 'KKKWWKKKKKK.', 'KKWWWKGGGGGK', 'KKKKKKGGGGGK', 'KGGGGGGGGGGK', 'KGGGGGGGGGGK', 'KKKKKKKKKKKK', 'K..........K', 'K..........K', '............'],
  sun: ['.....AA.....', '.A...AA...A.', '..A.KKKK.A..', '...KAAAAK...', '..KAAAAAAK..', 'AAKAAAAAAKAA', 'AAKAAAAAAKAA', '..KAAAAAAK..', '...KAAAAK...', '..A.KKKK.A..', '.A...AA...A.', '.....AA.....'],
  bell: ['............', '.....KK.....', '....KAAK....', '...KKKKKK...', '..KAAAAAAK..', '.KAAWAAAAAK.', '.KAWAAAAAAK.', 'KAAAAAAAAAAK', 'KKKKKKKKKKKK', '.KNNNNNNNNK.', '.KKKKKKKKKK.', '............'],
  arrow: ['....C...', '....CC..', 'CCCCCCC.', 'CCCCCCCC', 'CCCCCCC.', '....CC..', '....C...'],
  check: ['........', '......WW', '.....WWW', 'W...WWW.', 'WW.WWW..', 'WWWWW...', '.WWW....', '..W.....'],
  palm: ['...GGG..GGG...', '.GGGGGGGGGGGG.', 'GGG.GGGGGG.GGG', 'GG..GGNNGG..GG', 'G..GG.NN.GG..G', '...G..NN..G...', '......NN......', '......NN......', '.....NN.......', '.....NN.......', '.....NN.......', '.....NN.......', '....NNN.......', '....NNNN......'],
  parasol: ['......KK......', '....RRRRRR....', '..RRRWWWWRRR..', '.RRRWWWWWWRRR.', 'RRRRWWWWWWRRRR', 'R.RRR.WW.RRR.R', '......NN......', '......NN......', '......NN......', '......NN......', '......NN......', '......NN......'],
};

// Merges neighbouring squares of one colour into one rectangle.
export function rects(grid, colors = COLORS, dx = 0, dy = 0) {
  const out = [];
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      let n = 1;
      while (row[x + n] === c) n++;
      if (c !== '.') out.push(<rect key={`${x},${y}`} x={x + dx} y={y + dy} width={n} height="1" fill={colors[c] ?? COLORS[c]} />);
      x += n;
    }
  });
  return out;
}
export function Px({ name, size = 24, className = '', label }) {
  const g = GRIDS[name];
  return (
    <svg className={`px ${className}`} width={size} height={(size * g.length) / g[0].length} viewBox={`0 0 ${g[0].length} ${g.length}`} shapeRendering="crispEdges" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {rects(g)}
    </svg>
  );
}
// Places a grid inside a larger pixel scene.
export function At({ name, x, y, s = 6 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{rects(GRIDS[name])}</g>;
}
export const Box = ({ x, y, w, h, c, o }) => <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} />;

// Stepped silhouettes for hills and islands, snapped to a 6px grid.
export function Steps({ from, to, base, height, wave, c, w = 24, shift = 0 }) {
  const n = Math.ceil((to - from) / w);
  return Array.from({ length: n }, (_, i) => {
    const t = Math.sin((i + shift) / wave) * 0.6 + Math.sin((i + shift) / (wave * 0.41)) * 0.4;
    const h = Math.max(0, Math.round((height * t) / 6) * 6);
    return h > 0 ? <rect key={i} x={from + i * w} y={base - h} width={w} height={h} fill={c} /> : null;
  });
}
export function Cloud({ x, y, s = 1, c = '#fff', o = 0.9 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} opacity={o}><rect x="12" y="18" width="108" height="18" /><rect x="0" y="30" width="138" height="12" /><rect x="30" y="6" width="42" height="18" /><rect x="66" y="12" width="36" height="12" /></g>;
}
export function Dither({ flip = false, color }) {
  return <div className={`dither ${flip ? 'flip' : ''}`} style={{ color }} aria-hidden="true" />;
}
