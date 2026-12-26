// Soft wooden and metal ticks at the wheel, the beam and the bars. Silent until asked.

type Mark = { p: number; kind: "metal" | "wood"; pitch: number };

const MARKS: Mark[] = [
  // the wheel clicks round
  ...Array.from({ length: 11 }, (_, i) => ({ p: 0.54 + i * 0.009, kind: "metal" as const, pitch: 1500 + (i % 2) * 260 })),
  // the beam takes hold and lets go
  { p: 0.672, kind: "wood", pitch: 210 },
  { p: 0.765, kind: "wood", pitch: 260 },
  // seven bars, each a step higher
  ...Array.from({ length: 7 }, (_, i) => ({ p: 0.8 + (i + 1) * (0.084 / 7), kind: "wood" as const, pitch: 300 + i * 55 })),
];

export function createTicks() {
  let audio: AudioContext | null = null;
  let on = false;
  let last = 0;

  const play = ({ kind, pitch }: Mark) => {
    if (!audio) return;
    const t = audio.currentTime;
    const partials = kind === "metal" ? [1, 1.51] : [1];
    for (const m of partials) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = kind === "metal" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(pitch * m, t);
      if (kind === "wood") osc.frequency.exponentialRampToValueAtTime(pitch * 0.7, t + 0.08);
      gain.gain.setValueAtTime(kind === "metal" ? 0.035 : 0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "metal" ? 0.11 : 0.09));
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  };

  return {
    set(value: boolean) {
      on = value;
      if (on) {
        audio ||= new AudioContext();
        void audio.resume();
        play({ p: 0, kind: "wood", pitch: 340 });
      }
    },
    /** Call with the scroll progress before and after: plays what was passed. */
    cross(from: number, to: number) {
      if (!on || performance.now() - last < 45) return;
      const hit = MARKS.find((m) => (from < m.p && to >= m.p) || (from > m.p && to <= m.p));
      if (hit) {
        last = performance.now();
        play(hit);
      }
    },
    close() {
      void audio?.close();
      audio = null;
    },
  };
}
