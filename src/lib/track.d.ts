export type TrackStation = {
  id: "found" | "site" | "shop" | "software" | "erp" | "reports" | "all";
  /** Scroll progress at which the text starts and stops showing. */
  from: number;
  to: number;
  /** The side of the screen that is free for the text. */
  side: "left" | "right";
};

export type Track = {
  stations: TrackStation[];
  setProgress(p: number): void;
  /** -1..1 from the middle of the screen. */
  setPointer(x: number, y: number): void;
  /** The colour behind the scene now, as #rrggbb. */
  background(): string;
  resize(): void;
  renderOnce(p?: number): void;
  start(): void;
  stop(): void;
  info(): { calls: number; triangles: number };
  dispose(): void;
};

export function createTrack(canvas: HTMLCanvasElement, o?: { mobile?: boolean; reduced?: boolean }): Track;
