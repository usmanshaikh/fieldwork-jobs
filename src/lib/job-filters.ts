import type { JobSummary } from "./job-schema.ts";

type SearchParams = Record<string, string | string[] | undefined>;

export const JOBS_PER_PAGE = 6;

export type JobFilters = { query: string; stacks: string[]; locations: string[] };
export type JobsView = JobFilters & { page: number };

/** Builds sorted technology options with lowercase keys and readable labels. */
export function getTechStackOptions(jobs: readonly JobSummary[]) {
  return new Map(
    jobs
      .flatMap((job) => job.techStack)
      .sort((a, b) => a.localeCompare(b))
      .map((tech) => [tech.toLowerCase(), tech]),
  );
}

/** Normalizes a location for matching and groups entries such as Remote (UK) under Remote. */
function locationKey(location: string) {
  const normalized = location.trim().toLowerCase();
  return /^remote\b/.test(normalized) ? "remote" : normalized;
}

/** Builds unique location options, with Remote first and other locations alphabetical. */
export function getLocationOptions(jobs: readonly JobSummary[]) {
  const locations = new Map<string, string>();
  for (const { location } of jobs) {
    const key = locationKey(location);
    if (!locations.has(key)) locations.set(key, key === "remote" ? "Remote" : location);
  }
  return new Map(
    [...locations].sort(([a, aLabel], [b, bLabel]) => {
      if (a === "remote") return -1;
      if (b === "remote") return 1;
      return aLabel.localeCompare(bLabel);
    }),
  );
}

/** Reads search, filters, and page from the URL, cleaning values and applying defaults. */
export function readJobsView(params: SearchParams): JobsView {
  const page = typeof params.page === "string" ? Number(params.page) : 1;
  const stacks = typeof params.stack === "string" ? [params.stack] : (params.stack ?? []);
  const locations =
    typeof params.location === "string" ? [params.location] : (params.location ?? []);
  return {
    query: typeof params.q === "string" ? params.q.slice(0, 120) : "",
    stacks: [
      ...new Set(stacks.map((stack) => stack.trim().slice(0, 40).toLowerCase()).filter(Boolean)),
    ],
    locations: [
      ...new Set(locations.map((location) => locationKey(location.slice(0, 100))).filter(Boolean)),
    ],
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

/** Adds the current filters and page to a link so the results view can be restored. */
export function jobHref(path: string, { query, stacks, locations, page }: JobsView): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  for (const stack of stacks) params.append("stack", stack);
  for (const location of locations) params.append("location", location);
  if (page > 1) params.set("page", String(page));
  return params.size ? `${path}?${params}` : path;
}

/** Applies all filter groups before slicing the requested page and calculating its counts. */
export function getJobsPage(jobs: readonly JobSummary[], view: JobsView) {
  const query = view.query.trim().toLowerCase();
  const stacks = new Set(view.stacks);
  const locations = new Set(view.locations);
  const matches = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(query) &&
      (!locations.size || locations.has(locationKey(job.location))) &&
      (!stacks.size || job.techStack.some((tech) => stacks.has(tech.toLowerCase()))),
  );
  const total = matches.length;
  const pageCount = Math.ceil(total / JOBS_PER_PAGE);
  const page = Math.max(1, Math.min(view.page, pageCount));
  const offset = (page - 1) * JOBS_PER_PAGE;

  return {
    jobs: matches.slice(offset, offset + JOBS_PER_PAGE),
    total,
    page,
    pageCount,
    firstResult: total ? offset + 1 : 0,
    lastResult: Math.min(offset + JOBS_PER_PAGE, total),
  };
}
