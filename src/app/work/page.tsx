import styles from "@/components/Page.module.css";
import WorkList from "@/components/WorkList";
import { work } from "@/data/work";
import JsonLd from "@/components/JsonLd";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/work/", "Work", "Projects built by WebCraftify: the problem, what we built and what came of it.", { index: work.length > 0 });

export default function WorkPage() {
  return (
    <>
      <section className={`section honey ${styles.top}`} data-bg="#ffe9a8" data-rail="left">
        <div className="wrap">
          {work.length ? (
            <>
              <h1 className={styles.title}>Work</h1>
              <p className="lead">Open a project and roll through it.</p>
              <WorkList projects={work} />
            </>
          ) : (
            <h1 className={styles.title}>Our projects will roll in here.</h1>
          )}
        </div>
      </section>
      <section className={`section ice ${styles.end}`} data-bg="#c4d6ff" data-rail="drop">
        <div className="wrap">
          <div className={styles.endButton}>
            <a href="/#build" className="btn" data-rail-target>
              Build your track
            </a>
          </div>
        </div>
      </section>
      <JsonLd data={crumbs("/work/", "Work")} />
    </>
  );
}
