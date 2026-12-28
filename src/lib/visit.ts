"use client";

// What the visitor did on Home, shared between the parts of the page.
// It lives in memory only: nothing is stored, and it is gone when the page is closed.
import { useSyncExternalStore } from "react";

export type Stop = "demo" | "you" | "services" | "know" | "plan";

type Visit = {
  /** The kind of business the visitor picked, as an id from src/data/plan.ts. */
  business: string;
  /** The stops where the visitor did something. */
  done: Stop[];
  /** Goes up each time the visitor asks for a plan for their business, so the questionnaire can open at the next question. */
  asked: number;
};

let state: Visit = { business: "", done: [], asked: 0 };
const empty = state;
const listeners = new Set<() => void>();

const set = (next: Visit) => {
  state = next;
  listeners.forEach((l) => l());
};

export const visit = {
  business(id: string) {
    if (id !== state.business) set({ ...state, business: id });
  },
  done(stop: Stop) {
    if (!state.done.includes(stop)) set({ ...state, done: [...state.done, stop] });
  },
  /** "Make this my plan": keep the business and open the questionnaire at the second question. */
  ask(id: string) {
    set({ ...state, business: id, asked: state.asked + 1 });
  },
};

export const useVisit = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => empty,
  );
