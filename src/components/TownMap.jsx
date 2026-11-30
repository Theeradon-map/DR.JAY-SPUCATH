const PLACES = [
  ['Museum', 100, 34], ['Clinic', 300, 102], ['Pharmacy', 56, 150], ['Bank', 140, 150], ['Café', 100, 222],
  ['Market', 290, 150], ['Post office', 290, 222], ['Night market', 290, 34],
];
const LABEL = 'Town map. The hotel is at the bottom, facing north up Palm Road. The first cross street is Lotus Street: on the left are the bank and then the pharmacy beside it, with the café across the street. On the right, the market faces the post office. The second cross street is Temple Street: on the left is the museum on the north side. On the right are the night market on the north side and the clinic on the south side.';

export default function TownMap() {
  return (
    <svg className="map" viewBox="0 0 380 300" shapeRendering="crispEdges" role="img" aria-label={LABEL}>
      <rect width="380" height="300" fill="#b5e08f" />
      <path d="M200 0v262M0 68h380M0 186h380" stroke="#f6f4ec" strokeWidth="28" />
      <text x="10" y="72" fontSize="12" fill="#3d4a42">Temple Street</text>
      <text x="10" y="190" fontSize="12" fill="#3d4a42">Lotus Street</text>
      <text x="204" y="128" fontSize="12" fill="#3d4a42" transform="rotate(-90 204 128)" textAnchor="middle">Palm Road</text>
      {PLACES.map(([n, x, y]) => (
        <g key={n}><rect x={x - 39} y={y - 14} width="78" height="28" fill="#0e4d2a" /><text x={x} y={y + 4} fontSize="12" fill="#fff" textAnchor="middle">{n}</text></g>
      ))}
      <rect x="158" y="262" width="84" height="32" fill="#14201a" /><text x="200" y="283" fontSize="14" fontWeight="700" fill="#fff" textAnchor="middle">Hotel</text>
      <path d="M200 256v-20m-5 6 5-7 5 7" stroke="#14201a" strokeWidth="3" fill="none" />
    </svg>
  );
}
