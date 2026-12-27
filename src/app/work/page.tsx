import JsonLd from "@/components/JsonLd";
import styles from "@/components/Page.module.css";
import PlanBand from "@/components/PlanBand";
import WorkList from "@/components/WorkList";
import { emptyWork } from "@/data/site";
import { work } from "@/data/work";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/work/", "Work", "Projects built by WebCraftify: the problem, what we built and what came of it.", { index: work.length > 0 });

export default function WorkPage() {
  return (
    <>
      <section className={styles.top}>
        <div className="wrap">
          <h1>Work</h1>
          {work.length ? (
            <>
              <p className="lead">Open a project to read what the problem was and what we built.</p>
              <WorkList projects={work} />
            </>
          ) : (
            <p className="lead">{emptyWork}</p>
          )}
        </div>
      </section>
      <PlanBand title="Have a project of your own?" text="Answer two questions and see what we would build first." />
      <JsonLd data={crumbs("/work/", "Work")} />
    </>
  );
}
