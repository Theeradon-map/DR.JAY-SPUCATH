import { Person } from './Person.jsx';
import { At, Box } from './Px.jsx';

// The lobby stage. Guests walk in, speak, and react to what the player says.
export default function Lobby({ sit, mood, golden, patience, children }) {
  return (
    <div className={`lobby ${mood}`}>
      <svg className="lobby-bg" viewBox="0 0 960 264" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
        <Box x={0} y={0} w={960} h={264} c="#f3e2b8" />
        {Array.from({ length: 20 }, (_, i) => <Box key={i} x={i * 48} y={0} w={24} h={204} c="#efdaa8" />)}
        <Box x={0} y={168} w={960} h={36} c="#0e4d2a" /><Box x={0} y={168} w={960} h={6} c="#177a43" />
        {Array.from({ length: 41 }, (_, i) => <Box key={i} x={i * 24} y={204 + (i % 2) * 24} w={24} h={24} c="#e8d3a4" />)}
        {Array.from({ length: 41 }, (_, i) => <Box key={i} x={i * 24} y={228 - (i % 2) * 24} w={24} h={24} c="#dcc28a" />)}
        <Box x={0} y={252} w={960} h={12} c="#c9ab6d" />
        <Box x={36} y={30} w={108} h={174} c="#14201a" /><Box x={42} y={36} w={96} h={168} c="#bfe3f2" /><Box x={42} y={132} w={96} h={30} c="#4fa3bd" /><Box x={42} y={162} w={96} h={42} c="#8fc977" /><Box x={87} y={36} w={6} h={168} c="#14201a" />
        <Box x={816} y={36} w={108} h={66} c="#14201a" />
        {[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} x={822 + (i % 3) * 34} y={42 + Math.floor(i / 3) * 30} w={28} h={24} c={i % 2 ? '#ffb930' : '#f6f4ec'} />)}
        <At name="palm" x={168} y={132} s={6} />
      </svg>
      <div className="walker" key={sit.id}><Person name={sit.guest} mood={mood} phone={sit.phone} golden={golden} /></div>
      <div className="lobby-mid">{children}</div>
      <div className="clerk" aria-hidden="true"><Person name="You at the desk" mood={mood === 'angry' ? 'worried' : 'happy'} uniform /></div>
      <svg className="desk" viewBox="0 0 30 10" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true"><Box x={0} y={0} w={30} h={10} c="#14201a" /><Box x={1} y={1} w={29} h={2} c="#ffb930" /><Box x={1} y={3} w={29} h={7} c="#8a5a2b" /><Box x={4} y={5} w={10} h={3} c="#a8733d" /><Box x={17} y={5} w={10} h={3} c="#a8733d" /></svg>
      {patience !== null && <div className="patience" role="img" aria-label="Guest patience"><span style={{ transform: `scaleX(${patience})` }} className={patience < 0.33 ? 'low' : ''} /></div>}
    </div>
  );
}
