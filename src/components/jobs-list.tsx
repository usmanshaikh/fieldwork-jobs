"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useId, useOptimistic, useRef } from "react";
import {
  getJobsPage,
  getLocationOptions,
  getTechStackOptions,
  jobHref,
  JOBS_PER_PAGE,
  readJobsView,
  type JobFilters,
  type JobsView,
} from "@/lib/job-filters";
import type { JobSummary } from "@/lib/job-schema";
import form from "@/styles/forms.module.scss";
import styles from "@/styles/jobs-list.module.scss";
import { Button } from "./button";
import { CheckboxFilter } from "./checkbox-filter";
import { Icon } from "./icon";
import { SelectionChip } from "./selection-chip";
import { Skeleton } from "./skeleton";

const clearFilters: JobFilters = { query: "", stacks: [], locations: [] };

function FilterControls({
  filters,
  stacks,
  locations,
  onChange,
}: {
  filters: JobFilters;
  stacks: Map<string, string>;
  locations: Map<string, string>;
  onChange?: (filters: JobFilters) => void;
}) {
  const searchId = useId();
  const searchInput = useRef<HTMLInputElement>(null);

  return (
    <div className={styles.filters} aria-label="Filter open roles">
      <div className={form.field}>
        <label className={form.label} htmlFor={searchId}>
          Search by job title
        </label>
        <span className={styles.search}>
          <Icon name="search" />
          <input
            id={searchId}
            ref={searchInput}
            className={form.control}
            type="search"
            value={filters.query}
            maxLength={120}
            placeholder="e.g. React Developer"
            disabled={!onChange}
            onChange={(event) => onChange?.({ ...filters, query: event.target.value })}
          />
          {onChange && filters.query && (
            <Button
              variant="secondary"
              className={styles.clearSearch}
              aria-label="Clear search"
              onClick={() => {
                onChange({ ...filters, query: "" });
                searchInput.current?.focus();
              }}
            >
              <Icon name="close" />
            </Button>
          )}
        </span>
      </div>
      <CheckboxFilter
        label="Tech stack"
        allLabel="All tech stacks"
        options={stacks}
        selected={filters.stacks}
        onChange={onChange && ((next) => onChange({ ...filters, stacks: next }))}
      />
      <CheckboxFilter
        label="Location"
        allLabel="All locations"
        options={locations}
        selected={filters.locations}
        onChange={onChange && ((next) => onChange({ ...filters, locations: next }))}
      />
    </div>
  );
}

/** Renders job summaries and keeps the active filters and page in the URL. */
export function JobsList({ jobs }: { jobs: JobSummary[] }) {
  const searchParams = useSearchParams();
  const resultsStart = useRef<HTMLParagraphElement>(null);
  const urlView = readJobsView({
    q: searchParams.get("q") ?? "",
    stack: searchParams.getAll("stack"),
    location: searchParams.getAll("location"),
    page: searchParams.get("page") ?? "",
  });
  const [view, showView] = useOptimistic(urlView);

  /** Updates results immediately while Next.js picks up the new URL. */
  const updateView = (next: JobsView, historyMode: "replace" | "push") => {
    startTransition(() => {
      showView(next);
      const href = jobHref("/", next);
      if (historyMode === "push") window.history.pushState(null, "", href);
      else window.history.replaceState(null, "", href);
    });
  };

  /** Returns to page one when a filter changes the set of matching jobs. */
  const changeFilters = (next: JobFilters) => {
    updateView({ ...next, page: 1 }, "replace");
  };

  const removeFilter = (field: "stacks" | "locations", value: string) => {
    changeFilters({ ...view, [field]: view[field].filter((item) => item !== value) });
    resultsStart.current?.focus({ preventScroll: true });
  };

  /** Adds the selected page to browser history and moves focus to the results. */
  const changePage = (page: number) => {
    updateView({ ...view, page }, "push");
    resultsStart.current?.focus({ preventScroll: true });
    resultsStart.current?.scrollIntoView({ block: "start" });
  };

  const stacks = getTechStackOptions(jobs);
  const locations = getLocationOptions(jobs);
  const results = getJobsPage(jobs, view);
  const hasSelections = view.stacks.length > 0 || view.locations.length > 0;
  const hasFilters = Boolean(view.query) || hasSelections;

  return (
    <>
      <FilterControls
        filters={view}
        stacks={stacks}
        locations={locations}
        onChange={changeFilters}
      />
      {hasSelections && (
        <ul className={styles.activeFilters} aria-label="Selected filters">
          {view.stacks.map((tech) => {
            const label = stacks.get(tech) ?? tech;
            return (
              <li key={`stack-${tech}`}>
                <SelectionChip
                  label={label}
                  removeLabel={`Remove ${label} technology filter`}
                  onRemove={() => removeFilter("stacks", tech)}
                />
              </li>
            );
          })}
          {view.locations.map((location) => {
            const label = locations.get(location) ?? location;
            return (
              <li key={`location-${location}`}>
                <SelectionChip
                  label={label}
                  removeLabel={`Remove ${label} location filter`}
                  onRemove={() => removeFilter("locations", location)}
                />
              </li>
            );
          })}
        </ul>
      )}
      <section aria-label="Open role results">
        <div className={styles.resultsHeader}>
          <p ref={resultsStart} className={styles.count} tabIndex={-1} role="status">
            {results.total} {results.total === 1 ? "role" : "roles"}
          </p>
          {hasFilters && (
            <Button
              variant="secondary"
              className={styles.clearFilters}
              onClick={() => {
                changeFilters(clearFilters);
                resultsStart.current?.focus({ preventScroll: true });
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
        {results.total ? (
          <ul className={styles.list}>
            {results.jobs.map((job) => (
              <li key={job.id}>
                <Link
                  className={styles.row}
                  href={jobHref(`/jobs/${job.id}`, { ...view, page: results.page })}
                  aria-label={`${job.title}, ${job.location}, ${job.employmentType}`}
                >
                  <span className={styles.role}>
                    <span className={styles.title}>{job.title}</span>
                    <span className={styles.metadata}>
                      {job.location} · {job.employmentType}
                    </span>
                  </span>
                  <span className={styles.stack}>{job.techStack.join(", ")}</span>
                  <Icon name="forward" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <h2>No roles match your search</h2>
            <p>Try a different job title or adjust your filters.</p>
          </div>
        )}
        {results.pageCount > 1 && (
          <div className={styles.pagination}>
            <p role="status">
              Showing {results.firstResult}–{results.lastResult} of {results.total} roles
            </p>
            <nav aria-label="Jobs pagination">
              <Button
                variant="secondary"
                disabled={results.page === 1}
                onClick={() => changePage(results.page - 1)}
              >
                Previous
              </Button>
              <span>
                Page {results.page} of {results.pageCount}
              </span>
              <Button
                variant="secondary"
                disabled={results.page === results.pageCount}
                onClick={() => changePage(results.page + 1)}
              >
                Next
              </Button>
            </nav>
          </div>
        )}
      </section>
    </>
  );
}

export function JobsLoading() {
  return (
    <>
      <FilterControls filters={clearFilters} stacks={new Map()} locations={new Map()} />
      <div className={styles.resultsHeader}>
        <p className={styles.count} role="status">
          Loading roles…
        </p>
      </div>
      <div className={styles.list} aria-hidden="true">
        {Array.from({ length: JOBS_PER_PAGE }, (_, index) => (
          <div className={styles.row} key={index}>
            <span className={styles.role}>
              <Skeleton className={styles.skeletonTitle} />
              <Skeleton className={styles.skeletonMetadata} />
            </span>
            <Skeleton className={styles.skeletonStack} />
          </div>
        ))}
      </div>
    </>
  );
}
