import styles from "@/styles/skeleton.module.scss";

export function Skeleton({ className }: { className: string }) {
  return <span className={`${styles.placeholder} ${className}`} aria-hidden="true" />;
}
