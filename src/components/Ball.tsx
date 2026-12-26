/** The ball, flat: the same white bands as on the ride. Drawn around 0,0 with radius 20. */
export function BallShape({ colour = "var(--orange)" }: { colour?: string }) {
  return (
    <>
      <circle r="20" fill={colour} />
      <path d="M-19.6 -3.6 Q0 1.5 19.6 -3.6 L19.6 3 Q0 8.5 -19.6 3 Z" fill="#fff" />
      <path d="M-2.6 -19.8 Q5.5 0 -2.6 19.8 L2.4 19.8 Q10.5 0 2.4 -19.8 Z" fill="#fff" />
      <ellipse cx="-8" cy="-10" rx="4.6" ry="3" fill="#fff" opacity="0.75" transform="rotate(-35 -8 -10)" />
    </>
  );
}

export default function Ball({ size = 30, colour, className }: { size?: number; colour?: string; className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" width={size} height={size} className={className} aria-hidden="true">
      <BallShape colour={colour} />
    </svg>
  );
}
