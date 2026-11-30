import { At, Box, Cloud, Steps } from './Px.jsx';

const STARS = [[42, 48], [90, 108], [150, 30], [372, 36], [492, 126], [60, 180], [402, 120], [-120, 60], [-300, 120], [640, 48], [820, 96], [-480, 72], [980, 60]];
const G = 402; // ground line
const H = 54; // floor height
const LOBBY = 78;

// The hotel grows as the player buys upgrades. Lit windows are sold rooms.
export function HotelArt({ up, rooms, sold, night, hotel }) {
  const floors = rooms / 3;
  const wall = night ? '#d9d3bf' : '#fff6df';
  const top = G - LOBBY - floors * H;
  const order = Array.from({ length: rooms }, (_, i) => i).sort((a, b) => ((a * 7) % 11) - ((b * 7) % 11) || a - b);
  const lit = new Set(order.slice(0, sold));
  return (
    <>
      {up.restaurant ? <g>
        <Box x={18} y={336} w={120} h={66} c="#e08a3c" /><Box x={12} y={318} w={132} h={18} c="#a63a22" /><Box x={24} y={306} w={108} h={12} c="#d6452b" />
        {[30, 66, 102].map((x) => <Box key={x} x={x} y={348} w={24} h={30} c={night ? '#ffd873' : '#fdf1cf'} />)}
      </g> : null}
      {up.workshop ? <g><Box x={390} y={342} w={48} h={60} c="#6c7f86" /><Box x={384} y={330} w={60} h={12} c="#47575d" /><Box x={402} y={366} w={24} h={36} c="#14201a" /></g> : null}
      {up.spa ? <g>
        <Box x={396} y={402} w={120} h={24} c={wall} /><Box x={408} y={408} w={96} h={12} c={night ? '#2f9fb0' : '#58cbd8'} /><Box x={420} y={408} w={24} h={6} c="#fff" o={0.6} />
        <At name="parasol" x={444} y={336} s={6} />
      </g> : null}
      {Array.from({ length: floors }, (_, f) => {
        const y = G - LOBBY - (f + 1) * H;
        return (
          <g key={f} className="floor">
            <Box x={150} y={y} w={222} h={H} c={wall} /><Box x={144} y={y + H - 6} w={234} h={6} c="#0e4d2a" />
            {[0, 1, 2].map((c) => {
              const on = lit.has(f * 3 + c);
              const x = 162 + c * 72;
              return (
                <g key={c}>
                  <Box x={x} y={y + 6} w={54} h={36} c="#14201a" /><Box x={x + 6} y={y + 12} w={42} h={30} c={on ? '#ffcf5a' : night ? '#33505e' : '#9cc6cc'} />
                  <Box x={x + 24} y={y + 12} w={6} h={30} c="#14201a" />
                  {on && <><Box x={x + 6} y={y + 12} w={12} h={12} c="#d6452b" /><Box x={x + 36} y={y + 12} w={12} h={12} c="#d6452b" /></>}
                </g>
              );
            })}
          </g>
        );
      })}
      <Box x={138} y={top - 12} w={246} h={12} c="#0e4d2a" /><Box x={150} y={top - 18} w={222} h={6} c="#177a43" />
      {up.laundry ? <g><Box x={330} y={top - 48} w={6} h={30} c="#47575d" /><Box x={366} y={top - 48} w={6} h={30} c="#47575d" /><Box x={330} y={top - 48} w={42} h={6} c="#47575d" /><Box x={339} y={top - 42} w={9} h={12} c="#fff" /><Box x={354} y={top - 42} w={9} h={12} c="#fff" /></g> : null}
      <Box x={186} y={top - 54} w={138} h={36} c="#14201a" /><Box x={192} y={top - 48} w={126} h={24} c="#c6f36b" />
      <text x="255" y={top - 31} textAnchor="middle" fontSize="13" fontWeight="700" fill="#14201a" textLength={hotel.length > 14 ? 114 : undefined} lengthAdjust="spacingAndGlyphs">{hotel}</text>
      <Box x={150} y={G - LOBBY} w={222} h={LOBBY} c={night ? '#e4c27a' : '#f2e3bf'} />
      <Box x={162} y={G - 60} w={54} h={42} c="#14201a" /><Box x={168} y={G - 54} w={42} h={30} c={night ? '#ffe3a0' : '#bfe3f2'} />
      <Box x={306} y={G - 60} w={54} h={42} c="#14201a" /><Box x={312} y={G - 54} w={42} h={30} c={up.training ? '#ffb930' : night ? '#ffe3a0' : '#bfe3f2'} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Box key={i} x={216 + i * 12} y={G - 72} w={12} h={18} c={i % 2 ? '#fff' : '#177a43'} />)}
      <Box x={234} y={G - 54} w={54} h={54} c="#14201a" /><Box x={240} y={G - 48} w={18} h={48} c="#7cc4dd" /><Box x={264} y={G - 48} w={18} h={48} c="#7cc4dd" />
      <Box x={234} y={G} w={54} h={12} c="#e8d3a4" /><Box x={222} y={G + 12} w={78} h={30} c="#e8d3a4" />
    </>
  );
}

export default function HotelScene({ game, hotel }) {
  const night = game.phase === 'night' || game.phase === 'end';
  const morning = game.phase === 'morning';
  const sold = morning ? 0 : game.sold ?? 0;
  return (
    <svg className="scene" viewBox="0 0 520 440" preserveAspectRatio="xMidYMax meet" shapeRendering="crispEdges" role="img" aria-label={`${hotel}: ${game.rooms} rooms${morning ? '' : `, ${sold} occupied`}`}>
      <Box x={-1200} y={-1200} w={2920} h={1640} c={night ? '#16314a' : '#bfe3f2'} />
      {night
        ? <>{STARS.map(([x, y]) => <Box key={x} x={x} y={y} w={6} h={6} c="#f3e6b5" />)}<Box x={438} y={42} w={48} h={48} c="#f3e6b5" /><Box x={456} y={42} w={30} h={30} c="#16314a" /></>
        : <><Box x={438} y={54} w={48} h={48} c="#ffd66b" /><Box x={432} y={66} w={60} h={24} c="#ffd66b" /><Box x={450} y={48} w={24} h={60} c="#ffd66b" /><Cloud x={-210} y={90} /><Cloud x={6} y={48} s={0.7} /><Cloud x={630} y={108} /></>}
      <Steps from={-1200} to={1720} base={342} height={84} wave={7} c={night ? '#1c3f45' : '#7da9b8'} />
      <Box x={-1200} y={336} w={2920} h={42} c={night ? '#1d4a5c' : '#4fa3bd'} /><Box x={-1200} y={348} w={2920} h={6} c="#fff" o={0.18} />
      <Box x={-1200} y={372} w={2920} h={90} c={night ? '#24483a' : '#8fc977'} /><Box x={-1200} y={372} w={2920} h={6} c={night ? '#31604c' : '#b5e08f'} />
      {[-330, -210, 588, 720, -480, 870].map((x, i) => <At key={x} name="palm" x={x} y={318 - (i % 2) * 6} s={6} />)}
      <HotelArt up={game.upgrades} rooms={game.rooms} sold={sold} night={night} hotel={hotel} />
    </svg>
  );
}
