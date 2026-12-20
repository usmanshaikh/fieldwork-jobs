import styles from "@/styles/ui.module.scss";

const paths = {
  back: "M19 12H5m7-7-7 7 7 7",
  forward: "M5 12h14m-7-7 7 7-7 7",
  search: "m21 21-4.4-4.4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  down: "m6 9 6 6 6-6",
  close: "m6 6 12 12M18 6 6 18",
  check: "m5 12 4 4L19 6",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
