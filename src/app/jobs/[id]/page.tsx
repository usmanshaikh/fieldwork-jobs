import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Icon } from "@/components/icon";
import { JobActions } from "@/components/job-actions";
import { jobHref, readJobsView } from "@/lib/job-filters";
import { findJob } from "@/lib/jobs-db";
import { keepSkeletonVisible } from "@/lib/loading";
import styles from "@/styles/job-detail.module.scss";
import ui from "@/styles/ui.module.scss";

export const metadata: Metadata = { title: "Job detail" };

/** Loads the job from the URL and preserves the list filters in the back link. */
export default async function JobDetail({ params, searchParams }: PageProps<"/jobs/[id]">) {
  await connection();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const jobId = /^[1-9]\d*$/.test(id) ? Number(id) : NaN;
  const job = Number.isSafeInteger(jobId) ? findJob(jobId) : undefined;
  if (!job) notFound();
  await keepSkeletonVisible();

  return (
    <main id="main-content" className={ui.page}>
      <div className={styles.heading}>
        <Link className={ui.backLink} href={jobHref("/", readJobsView(query))}>
          <Icon name="back" /> Back to open roles
        </Link>
        <h1 className={ui.heading}>{job.title}</h1>
      </div>
      <div className={styles.layout}>
        <aside className={styles.details} aria-label="Role details">
          <dl>
            <div>
              <dt>Location &amp; type</dt>
              <dd>
                {job.location} · {job.employmentType}
              </dd>
            </div>
            <div>
              <dt>Tech stack</dt>
              <dd>{job.techStack.join(", ")}</dd>
            </div>
          </dl>
          <JobActions title={job.title} jobAdded={query.added === "1"} />
        </aside>
        <article className={styles.description} aria-label="Job description">
          <p>{job.description}</p>
          {job.responsibilities.length > 0 && (
            <section aria-labelledby="responsibilities">
              <h2 id="responsibilities">What you’ll do</h2>
              <ul>
                {job.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {job.requirements.length > 0 && (
            <section aria-labelledby="requirements">
              <h2 id="requirements">What you’ll bring</h2>
              <ul>
                {job.requirements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </div>
    </main>
  );
}
