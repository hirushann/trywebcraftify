// The parts of the ride, flat. Each one stands on the rail: the rail is at y = 0,
// the middle is at x = 0, and a part is about 150 wide and 130 high.
import type { PartId } from "@/data/track";
import { BallShape } from "./Ball";

const navy = "var(--navy)";
const orange = "var(--orange)";

function Bowl() {
  return (
    <>
      <path d="M-48 -70 L-52 0 M48 -70 L52 0" stroke={navy} strokeWidth="6" strokeLinecap="round" fill="none" />
      <rect x="-13" y="-62" width="26" height="34" rx="5" fill={navy} />
      <path d="M-70 -100 C-52 -50 52 -50 70 -100 Z" fill="#fff" />
      <path d="M-70 -100 C-52 -50 52 -50 70 -100" fill="none" stroke="#9db9ff" strokeWidth="4" />
      <ellipse cx="0" cy="-100" rx="70" ry="17" fill="#fff" stroke={orange} strokeWidth="8" />
      <ellipse cx="0" cy="-92" rx="13" ry="4.5" fill={navy} />
    </>
  );
}

function Browser() {
  return (
    <>
      <path d="M-58 0 V-20 M58 0 V-20" stroke={navy} strokeWidth="7" />
      <rect x="-70" y="-122" width="140" height="112" rx="14" fill="#fff" stroke={navy} strokeWidth="5" />
      <path d="M-70 -102 V-108 Q-70 -122 -56 -122 H56 Q70 -122 70 -108 V-102 Z" fill={navy} />
      <circle cx="-56" cy="-111" r="4" fill={orange} />
      <circle cx="-44" cy="-111" r="4" fill="var(--sun)" />
      <circle cx="-32" cy="-111" r="4" fill="var(--green)" />
      <rect x="-18" y="-115" width="70" height="8" rx="4" fill="#fff" />
      <rect x="-56" y="-90" width="34" height="9" rx="4" fill={navy} />
      <rect x="-56" y="-74" width="26" height="6" rx="3" fill="#c4d6ff" />
      <rect x="-56" y="-62" width="26" height="12" rx="4" fill={orange} />
      <rect x="26" y="-90" width="32" height="42" rx="6" fill="var(--sky)" />
      <rect x="26" y="-42" width="14" height="20" rx="4" fill="var(--green)" />
      <rect x="44" y="-42" width="14" height="20" rx="4" fill="var(--sun)" />
      <circle cx="0" cy="-42" r="23" fill="#c4d6ff" stroke={orange} strokeWidth="6" />
    </>
  );
}

function Shop() {
  return (
    <>
      <rect x="-58" y="-98" width="116" height="92" rx="12" fill="var(--sky)" />
      <circle cx="0" cy="-36" r="25" fill="#c4d6ff" stroke="#fff" strokeWidth="6" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path
          key={i}
          d={`M${-52 + i * 14.8} -118 h14.8 l3.6 34 q-9 12 -18 0 z`}
          transform={`translate(${(i - 3) * 1.4} 0)`}
          fill={i % 2 ? "#fff" : orange}
        />
      ))}
      <rect x="-66" y="-8" width="132" height="8" rx="4" fill={navy} />
      <rect x="-72" y="-34" width="26" height="26" rx="4" fill="var(--sun)" />
      <rect x="-72" y="-24" width="26" height="5" fill={navy} />
      <rect x="44" y="-30" width="28" height="22" rx="4" fill="#fff" />
      <rect x="44" y="-22" width="28" height="5" fill={navy} />
      <rect x="49" y="-48" width="19" height="18" rx="4" fill="var(--green)" />
      <rect x="49" y="-42" width="19" height="4" fill={navy} />
    </>
  );
}

function Wheel() {
  const spokes = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);
  const r = (n: number) => Math.round(n * 10) / 10;
  return (
    <>
      <path d="M-30 0 L0 -68 L30 0" stroke={navy} strokeWidth="7" fill="none" strokeLinejoin="round" />
      {spokes.map((a) => (
        <g key={a}>
          <line x1="0" y1="-68" x2={r(Math.cos(a) * 56)} y2={r(-68 + Math.sin(a) * 56)} stroke={navy} strokeWidth="3.5" />
          <circle cx={r(Math.cos(a) * 46)} cy={r(-68 + Math.sin(a) * 46)} r="9" fill="#fff" stroke="#9db9ff" strokeWidth="3" />
        </g>
      ))}
      <circle cx="0" cy="-68" r="60" fill="none" stroke={orange} strokeWidth="8" />
      <circle cx="0" cy="-68" r="20" fill="none" stroke={navy} strokeWidth="4" />
      <circle cx="0" cy="-68" r="8" fill={orange} stroke={navy} strokeWidth="4" />
    </>
  );
}

function Beam() {
  const colours = [navy, "var(--sun)", orange, "var(--green)", "var(--sky)"];
  return (
    <>
      <path d="M-68 0 V-70 M68 0 V-70" stroke={navy} strokeWidth="6" />
      <rect x="-76" y="-78" width="152" height="15" rx="7.5" fill={orange} />
      {colours.map((c, i) => (
        <g key={c} transform={`translate(${(i - 2) * 29} -30)`}>
          <line x1="0" y1="-33" x2="0" y2="-14" stroke={navy} strokeWidth="3" />
          <g transform="scale(0.62)">
            <BallShape colour={c} />
          </g>
          <circle r="15" fill="none" stroke="#fff" strokeWidth="3.5" />
        </g>
      ))}
    </>
  );
}

function Bars() {
  const fill = [navy, "var(--sky)", "#fff", navy, orange];
  return (
    <>
      {fill.map((c, i) => (
        <g key={i}>
          <rect x={-70 + i * 29} y={-36 - i * 22} width="23" height={36 + i * 22} rx="6" fill={c} />
          <rect x={-72 + i * 29} y={-42 - i * 22} width="27" height="9" rx="4.5" fill="#fff" stroke={navy} strokeWidth="2" />
        </g>
      ))}
    </>
  );
}

const art: Record<PartId, () => React.JSX.Element> = {
  bowl: Bowl,
  window: Browser,
  awning: Shop,
  wheel: Wheel,
  beam: Beam,
  bars: Bars,
};

export default function Glyph({ part }: { part: PartId }) {
  const Art = art[part];
  return <Art />;
}
