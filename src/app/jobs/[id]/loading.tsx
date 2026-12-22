import { Skeleton } from "@/components/skeleton";
import styles from "@/styles/job-detail.module.scss";
import ui from "@/styles/ui.module.scss";

/** Shows the detail skeleton while Next.js prepares the job page for this route. */
export default function LoadingJob() {
  return (
    <main id="main-content" className={ui.page}>
      <p className={ui.srOnly} role="status">
        Loading role…
      </p>
      <div className={styles.heading}>
        <Skeleton className={styles.loadingBack} />
        <Skeleton className={styles.loadingTitle} />
      </div>
      <div className={styles.layout}>
        <div className={`${styles.description} ${styles.loadingLines}`}>
          <Skeleton className={styles.loadingLine} />
          <Skeleton className={styles.loadingLine} />
          <Skeleton className={styles.loadingShortLine} />
        </div>
        <div className={`${styles.details} ${styles.loadingLines}`}>
          <Skeleton className={styles.loadingLine} />
          <Skeleton className={styles.loadingShortLine} />
        </div>
      </div>
    </main>
  );
}
