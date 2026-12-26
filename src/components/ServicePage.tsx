import JsonLd from "./JsonLd";
import Lanes from "./Lanes";
import TrackMap from "./TrackMap";
import { service, type Service } from "@/data/services";
import { site } from "@/data/site";
import styles from "./Service.module.css";

const HEX = { honey: "#ffe9a8", blue: "#9db9ff", ice: "#c4d6ff", peach: "#ffd9bd", mint: "#bdeedd", navy: "#1e356a" };

export default function ServicePage({ slug }: { slug: Service["slug"] }) {
  const s = service(slug);
  const dark = s.colour === "navy";
  const tone = dark ? "dark" : "light";
  const build = `/?pick=${s.pick}#build`;

  return (
    <>
      <section className={`section ${s.colour} ${styles.hero}`} data-bg={HEX[s.colour]} data-tone={tone} data-rail="left">
        <div className={styles.heroText}>
          <h1>{s.question}</h1>
          <p className="lead">{s.intro}</p>
          <a href={build} className="btn">
            Build your track
          </a>
        </div>
        {/* the picture of this station, running off the right edge */}
        <div className={styles.heroArt}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.still} alt={s.stillAlt} width={1920} height={1080} fetchPriority="high" data-still={s.slug} />
        </div>
      </section>

      <section className="section white" data-bg="#ffffff" data-rail="left">
        <div className="wrap">
          <h2 className={styles.title}>{s.makesTitle}</h2>
          <ul className={styles.makes}>
            {s.makes.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </section>

      {slug === "erp" && (
        <section className="section blue" data-bg="#9db9ff" data-rail="right">
          <div className="wrap">
            <h2 className={styles.title}>Five lanes, one beam</h2>
            <p className="lead">Start with one lane, add the next when it runs.</p>
            <Lanes />
          </div>
        </section>
      )}

      <section className="section mint" data-bg="#bdeedd" data-rail={slug === "erp" ? "left" : "right"}>
        <div className="wrap">
          <h2 className={styles.title}>{s.trackTitle}</h2>
          <p className="lead">{s.trackText}</p>
          <TrackMap here={s.part} page={`/${s.slug}/`} />
        </div>
      </section>

      <section className="section peach" data-bg="#ffd9bd" data-rail="left">
        <div className="wrap">
          <h2 className={styles.title}>Honest answers</h2>
          <dl className={styles.answers}>
            {s.answers.map((a) => (
              <div key={a.q}>
                <dt>{a.q}</dt>
                <dd>{a.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`section ${slug === "agencies" ? "white" : "honey"} ${styles.end}`} data-bg={slug === "agencies" ? "#ffffff" : "#ffe9a8"} data-rail="drop">
        <div className="wrap">
          <h2 className={styles.title}>See your own track</h2>
          <p className="lead">Two questions, one minute. This part is already chosen.</p>
          <div className={styles.endButton}>
            <a href={build} className="btn" data-rail-target>
              Build your track
            </a>
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.meta.title,
          description: s.meta.description,
          url: `${site.url}/${s.slug}/`,
          provider: { "@type": "Organization", name: site.name, url: `${site.url}/` },
        }}
      />
    </>
  );
}
