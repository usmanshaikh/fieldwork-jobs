import { connection } from "next/server";
import { Suspense } from "react";
import { JobsList, JobsLoading } from "@/components/jobs-list";
import { listJobs } from "@/lib/jobs-db";
import { keepSkeletonVisible } from "@/lib/loading";
import ui from "@/styles/ui.module.scss";

export default function Home() {
  return (
    <main id="main-content" className={ui.page}>
      <h1 className={ui.heading}>Open roles</h1>
      <Suspense fallback={<JobsLoading />}>
        <OpenRoles />
      </Suspense>
    </main>
  );
}

async function OpenRoles() {
  await connection();
  const loading = keepSkeletonVisible();
  const jobs = listJobs();
  await loading;
  return <JobsList jobs={jobs} />;
}
