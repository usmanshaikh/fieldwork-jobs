import styles from "@/styles/selection-chip.module.scss";
import { Button } from "./button";
import { Icon } from "./icon";

export function SelectionChip({
  label,
  onRemove,
  removeLabel = `Remove ${label}`,
}: {
  label: string;
  onRemove: () => void;
  removeLabel?: string;
}) {
  return (
    <span className={styles.chip}>
      <span>{label}</span>
      <Button
        variant="secondary"
        className={styles.remove}
        aria-label={removeLabel}
        onClick={onRemove}
      >
        <Icon name="close" />
      </Button>
    </span>
  );
}
