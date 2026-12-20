import { useEffect, useId, useRef } from "react";
import form from "@/styles/forms.module.scss";
import styles from "@/styles/jobs-list.module.scss";
import { Icon } from "./icon";

export function CheckboxFilter({
  label,
  allLabel,
  options,
  selected,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: ReadonlyMap<string, string>;
  selected: string[];
  onChange?: (selected: string[]) => void;
}) {
  const id = useId();
  const details = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const choices = new Map(options);
  for (const value of selected) {
    if (!choices.has(value)) choices.set(value, value);
  }

  let summary = allLabel;
  if (selected.length === 1) summary = choices.get(selected[0]) ?? selected[0];
  if (selected.length > 1) summary = `${selected.length} selected`;

  useEffect(() => {
    const menu = details.current;
    if (!menu) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (menu.open && event.target instanceof Node && !menu.contains(event.target))
        menu.open = false;
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  return (
    <div className={form.field}>
      <span id={id} className={form.label}>
        {label}
      </span>
      {onChange ? (
        <details
          ref={details}
          className={styles.checkboxFilter}
          onBlur={(event) => {
            // Clicking label text can briefly leave focus on the document.
            const next = event.relatedTarget;
            if (next && !event.currentTarget.contains(next)) event.currentTarget.open = false;
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            trigger.current?.focus();
            event.currentTarget.open = false;
          }}
        >
          <summary
            ref={trigger}
            className={`${form.control} ${styles.filterSummary}`}
            aria-labelledby={`${id} ${id}-selection`}
          >
            <span id={`${id}-selection`}>{summary}</span>
            <Icon name="down" />
          </summary>
          <div className={styles.filterOptions} role="group" aria-labelledby={id}>
            <p>Matches any checked option.</p>
            {[...choices].map(([value, optionLabel], index) => (
              <label key={value} htmlFor={`${id}-option-${index}`}>
                <input
                  id={`${id}-option-${index}`}
                  type="checkbox"
                  checked={selected.includes(value)}
                  onChange={(event) =>
                    onChange(
                      event.target.checked
                        ? [...selected, value]
                        : selected.filter((item) => item !== value),
                    )
                  }
                />
                <span>{optionLabel}</span>
              </label>
            ))}
          </div>
        </details>
      ) : (
        <span className={`${form.control} ${styles.filterSummary}`} aria-disabled="true">
          <span>{summary}</span>
          <Icon name="down" />
        </span>
      )}
    </div>
  );
}
