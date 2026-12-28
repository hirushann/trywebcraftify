"use client";

import { useState } from "react";
import { businesses } from "@/data/plan";
import { home } from "@/data/site";
import { visit } from "@/lib/visit";
import styles from "./Home.module.css";

const words = home.pick;

/** One line in the opening: "I run a shop". It takes the visitor to their own kind of business further down. */
export default function HeroPick() {
  const [id, setId] = useState(businesses[0].id);
  return (
    <form
      className={styles.pick}
      onSubmit={(e) => {
        e.preventDefault();
        visit.business(id);
        visit.done("you");
        const target = document.getElementById("you");
        target?.scrollIntoView();
        target?.focus({ preventScroll: true });
      }}
    >
      <label htmlFor="hero-run">{words.label}</label>
      <select id="hero-run" value={id} onChange={(e) => setId(e.target.value)}>
        {businesses.map((b) => (
          <option key={b.id} value={b.id}>
            {b.label.replace(/^A/, "a")}
          </option>
        ))}
      </select>
      <button type="submit" className="btn line">
        {words.button}
      </button>
    </form>
  );
}
