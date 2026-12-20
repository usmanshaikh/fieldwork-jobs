import assert from "node:assert/strict";
import { test } from "node:test";
import jobs from "../src/data/jobs.json" with { type: "json" };
import { getJobsPage, getLocationOptions, jobHref, readJobsView } from "../src/lib/job-filters.ts";

test("the second page shows roles 7 through 12 out of 50", () => {
  const results = getJobsPage(jobs, readJobsView({ page: "2" }));

  assert.deepEqual(
    results.jobs.map((job) => job.id),
    [7, 8, 9, 10, 11, 12],
  );
  assert.equal(results.firstResult, 7);
  assert.equal(results.lastResult, 12);
  assert.equal(results.total, 50);
  assert.equal(results.pageCount, 9);
});

test("search and tech-stack filters apply to all roles before pagination", () => {
  const results = getJobsPage(jobs, readJobsView({ q: " FRONTEND ", stack: "React", page: "3" }));

  assert.deepEqual(
    results.jobs.map((job) => job.id),
    [8, 13, 18, 29, 42],
  );
  assert.equal(results.total, 5);
  assert.equal(results.page, 1);
});

test("matching any checked technology still requires the selected location and title", () => {
  const view = readJobsView({ q: "Engineer", stack: ["Node.js", "React"], location: "Bristol" });
  const results = getJobsPage(jobs, view);

  assert.deepEqual(
    results.jobs.map((job) => job.id),
    [5, 8, 29],
  );
});

test("the first location option groups remote listings, including regional variants", () => {
  const listings = [jobs[0], jobs[2], { ...jobs[0], id: 51, location: "Remote (UK)" }];
  const view = readJobsView({ location: "remote" });

  assert.deepEqual([...getLocationOptions(listings)][0], ["remote", "Remote"]);
  assert.deepEqual(
    getJobsPage(listings, view).jobs.map((job) => job.id),
    [3, 51],
  );
});

test("checking India and Remote returns listings from either location", () => {
  const listings = [jobs[0], jobs[2], { ...jobs[0], id: 51, location: "India" }];
  const view = readJobsView({ location: ["India", "Remote"] });
  const results = getJobsPage(listings, view);

  assert.deepEqual(
    results.jobs.map((job) => job.id),
    [3, 51],
  );
});

test("detail links carry multiple technologies, locations, and page back to the list", () => {
  const view = readJobsView({
    q: "Engineer",
    stack: ["React", "Node.js"],
    location: ["Bristol", "Remote"],
    page: "2",
  });
  const detail = new URL(jobHref("/jobs/8", view), "http://localhost");
  const backHref = jobHref(
    "/",
    readJobsView({
      ...Object.fromEntries(detail.searchParams),
      stack: detail.searchParams.getAll("stack"),
      location: detail.searchParams.getAll("location"),
    }),
  );

  assert.equal(
    backHref,
    "/?q=Engineer&stack=react&stack=node.js&location=bristol&location=remote&page=2",
  );
  assert.equal(readJobsView({ page: "0" }).page, 1);
});
