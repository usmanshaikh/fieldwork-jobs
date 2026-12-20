import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "../src/app/api/jobs/route.ts";
import { jobFormSchema } from "../src/lib/job-schema.ts";
import { findJob, listJobs } from "../src/lib/jobs-db.ts";

process.env.FIELDWORK_DB_PATH = ":memory:";

function postJob(body) {
  return POST(
    new Request("http://localhost/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(body),
    }),
  );
}

const validJob = {
  title: " Studio's QA Engineer ",
  location: "Bristol",
  employmentType: "Contract",
  techStack: ["Playwright", "TypeScript", "playwright"],
  description: "Build regression checks for the studio’s client projects.",
};

test("POST /api/jobs rejects invalid jobs without writing them", async () => {
  const before = listJobs().length;
  const response = await postJob({
    ...validJob,
    title: " ",
    techStack: [],
    responsibilities: ["x".repeat(201)],
  });
  const { errors } = await response.json();

  assert.equal(response.status, 400);
  assert.deepEqual(errors.title, ["Enter a job title."]);
  assert.deepEqual(errors.techStack, ["Enter at least one technology."]);
  assert.deepEqual(errors.responsibilities, ["Use 200 characters or fewer per item."]);
  assert.equal(listJobs().length, before);
});

test("POST /api/jobs rejects unsupported content types before writing", async () => {
  const before = listJobs().length;
  const response = await POST(
    new Request("http://localhost/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(validJob),
    }),
  );

  assert.equal(response.status, 415);
  assert.equal(listJobs().length, before);
});

test("POST /api/jobs enforces its byte limit without a Content-Length header", async () => {
  const before = listJobs().length;
  const response = await postJob({ ...validJob, description: "a".repeat(65_536) });

  assert.equal(response.status, 413);
  assert.equal(listJobs().length, before);
});

test("POST /api/jobs saves valid jobs and makes them available to the listing and detail pages", async () => {
  assert.equal(listJobs().length, 50);
  const response = await postJob(validJob);
  const { id } = await response.json();

  assert.equal(response.status, 201);
  assert.equal(response.headers.get("Location"), `/jobs/${id}`);
  assert.equal(listJobs().length, 51);
  assert.equal(listJobs()[0].id, id);
  assert.equal(findJob(id)?.title, "Studio's QA Engineer");
  assert.equal(findJob(id)?.description, validJob.description);
  assert.equal(findJob(id)?.techStack.length, 2);
  assert.deepEqual(findJob(id)?.responsibilities, []);
  assert.deepEqual(findJob(id)?.requirements, []);
});

test("the Add Job form saves responsibilities and requirements as separate bullet lists", async () => {
  const job = jobFormSchema.parse({
    ...validJob,
    responsibilities: "Write regression tests\r\n\r\n- Review automated checks",
    requirements: "• TypeScript experience\nAn eye for edge cases",
  });
  const response = await postJob(job);
  const { id } = await response.json();

  assert.equal(response.status, 201);
  assert.deepEqual(findJob(id)?.responsibilities, [
    "Write regression tests",
    "Review automated checks",
  ]);
  assert.deepEqual(findJob(id)?.requirements, ["TypeScript experience", "An eye for edge cases"]);
});
