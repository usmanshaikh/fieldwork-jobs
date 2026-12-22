import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AddJobForm } from "@/components/add-job-form";
import { Icon } from "@/components/icon";
import { listJobs } from "@/lib/jobs-db";
import { getLocationOptions, getTechStackOptions } from "@/lib/job-filters";
import styles from "@/styles/forms.module.scss";
import ui from "@/styles/ui.module.scss";

export const metadata: Metadata = { title: "Add job" };

export default function AddJobPage() {
  return (
    <main id="main-content" className={ui.page}>
      <div className={styles.readingColumn}>
        <div className={styles.formHeader}>
          <Link className={ui.backLink} href="/">
            <Icon name="back" /> Back to open roles
          </Link>
          <h1 className={ui.heading}>Add job</h1>
        </div>
        <Suspense fallback={<p role="status">Loading job form…</p>}>
          <AddJobFormWithOptions />
        </Suspense>
      </div>
    </main>
  );
}

/** Builds technology and location suggestions from jobs already saved in SQLite. */
async function AddJobFormWithOptions() {
  await connection();
  const jobs = listJobs();
  const techOptions = [...getTechStackOptions(jobs).values()];
  const locationOptions = getLocationOptions(jobs);
  locationOptions.delete("remote");
  return <AddJobForm techOptions={techOptions} locationOptions={[...locationOptions.values()]} />;
}
