"use client";

import { useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { maxTechnologyLength } from "@/lib/job-schema";
import styles from "@/styles/tech-stack-field.module.scss";
import { fieldAttributes, FormField } from "./form-field";
import { SelectionChip } from "./selection-chip";

const hint = "Choose a suggestion or press Enter to add a new technology.";

type TechStackFieldProps = {
  options: string[];
  value: string[];
  inputRef: (element: HTMLInputElement | null) => void;
  onChange: (value: string[]) => void;
  onBlur: () => void;
  error?: string;
};

/** Suggests existing technologies and allows new ones to be added as removable chips. */
export function TechStackField({
  options,
  value,
  inputRef,
  onChange,
  onBlur,
  error,
}: TechStackFieldProps) {
  const id = useId();
  const listId = `${id}-suggestions`;
  const input = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);

  // A cached Add Job page can be hidden and shown again.
  useEffect(
    () => () => {
      setSearch("");
      setOpen(false);
      setHighlighted(-1);
    },
    [],
  );

  const term = search.trim();
  const query = term.toLowerCase();
  const known = new Map(options.map((option) => [option.toLowerCase(), option]));
  const selected = new Map(value.map((tech) => [tech.toLowerCase(), tech]));
  const matches = query
    ? options
        .filter((option) => {
          const name = option.toLowerCase();
          return name.includes(query) && !selected.has(name);
        })
        .slice(0, 5)
    : [];

  const choices = matches.map((name) => ({ name, isNew: false }));
  if (query && !known.has(query) && !selected.has(query)) {
    choices.push({ name: term, isNew: true });
  }
  const expanded = open && choices.length > 0;

  const addTechnologies = (names: string[]) => {
    const next = new Map(selected);
    for (const name of names) {
      const trimmed = name.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !next.has(key)) next.set(key, known.get(key) ?? trimmed);
    }
    onChange([...next.values()]);
    setSearch("");
    setOpen(false);
    setHighlighted(-1);
  };

  const removeTechnology = (name: string) => {
    onChange(value.filter((tech) => tech !== name));
    input.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;

    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && choices.length) {
      event.preventDefault();
      setOpen(true);
      setHighlighted((current) => {
        if (event.key === "ArrowDown") return Math.min(current + 1, choices.length - 1);
        return current > 0 ? current - 1 : choices.length - 1;
      });
    } else if (event.key === "Escape" && expanded) {
      event.preventDefault();
      setOpen(false);
      setHighlighted(-1);
    } else if ((event.key === "Enter" || event.key === ",") && term) {
      event.preventDefault();
      const choice = expanded && event.key === "Enter" ? choices[highlighted] : undefined;
      addTechnologies([choice?.name ?? term]);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!/[,\n]/.test(text)) return;
    event.preventDefault();
    addTechnologies(text.split(/[,\r\n]+/));
  };

  return (
    <FormField id={id} label="Tech stack" error={error} hint={hint}>
      <div className={styles.field}>
        <div className={styles.editor} data-invalid={Boolean(error)}>
          {value.map((tech) => (
            <SelectionChip key={tech} label={tech} onRemove={() => removeTechnology(tech)} />
          ))}
          <input
            {...fieldAttributes(id, error, hint)}
            ref={(element) => {
              input.current = element;
              inputRef(element);
            }}
            className={styles.input}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-required="true"
            aria-expanded={expanded}
            aria-controls={expanded ? listId : undefined}
            aria-activedescendant={
              expanded && choices[highlighted] ? `${listId}-${highlighted}` : undefined
            }
            placeholder={value.length ? "Add another technology" : "Search or add a technology"}
            value={search}
            maxLength={maxTechnologyLength}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpen(true);
              setHighlighted(-1);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              setOpen(false);
              setHighlighted(-1);
              onBlur();
            }}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
          />
        </div>
        {expanded && (
          <ul
            id={listId}
            className={styles.options}
            role="listbox"
            aria-label="Technology suggestions"
          >
            {choices.map(({ name, isNew }, index) => (
              <li
                id={`${listId}-${index}`}
                key={name}
                role="option"
                aria-selected={highlighted === index}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => addTechnologies([name])}
              >
                {isNew ? `Add “${name}”` : name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </FormField>
  );
}
