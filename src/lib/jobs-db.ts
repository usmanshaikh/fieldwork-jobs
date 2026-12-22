import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import sampleJobs from "../data/jobs.json" with { type: "json" };
import type { Job, JobSummary, NewJob } from "./job-schema.ts";

type JobRow = {
  id: number;
  title: string;
  location: string;
  employment_type: Job["employmentType"];
  tech_stack: string;
  description: string;
  responsibilities: string;
  requirements: string;
  is_sample: 0 | 1;
};

type JobSummaryRow = Pick<
  JobRow,
  "id" | "title" | "location" | "employment_type" | "tech_stack" | "is_sample"
>;

let database: DatabaseSync | undefined;

/** Opens SQLite on first use, seeds missing sample jobs, and reuses the connection. */
function openDatabase() {
  if (database) return database;

  const dataDirectory = process.env.RAILWAY_VOLUME_MOUNT_PATH || ".data";
  const path = process.env.FIELDWORK_DB_PATH || resolve(dataDirectory, "fieldwork.sqlite");
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });

  const db = new DatabaseSync(path, { timeout: 5_000 });
  try {
    db.exec("BEGIN IMMEDIATE");
    db.exec(`
      CREATE TABLE IF NOT EXISTS jobs (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        location TEXT NOT NULL,
        employment_type TEXT NOT NULL CHECK (employment_type IN ('Full-time', 'Part-time', 'Contract')),
        tech_stack TEXT NOT NULL,
        description TEXT NOT NULL,
        responsibilities TEXT NOT NULL DEFAULT '[]',
        requirements TEXT NOT NULL DEFAULT '[]',
        is_sample INTEGER NOT NULL DEFAULT 0 CHECK (is_sample IN (0, 1))
      )
    `);

    const seed = db.prepare(`
      INSERT OR IGNORE INTO jobs
        (id, title, location, employment_type, tech_stack, description, responsibilities, requirements, is_sample)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    for (const job of sampleJobs) {
      seed.run(
        job.id,
        job.title,
        job.location,
        job.employmentType,
        JSON.stringify(job.techStack),
        job.description,
        JSON.stringify(job.responsibilities),
        JSON.stringify(job.requirements),
      );
    }

    db.exec("COMMIT");
    database = db;
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

/** Converts a SQLite row to the fields used by the jobs list and its filters. */
function toSummary(row: JobSummaryRow): JobSummary {
  return {
    id: row.id,
    title: row.title,
    location: row.is_sample === 1 && row.location === "Remote (UK)" ? "Remote" : row.location,
    employmentType: row.employment_type,
    techStack: JSON.parse(row.tech_stack) as string[],
  };
}

/** Reads job summaries, with the most recently posted jobs ahead of the samples. */
export function listJobs(): JobSummary[] {
  const rows = openDatabase()
    .prepare(
      `
    SELECT id, title, location, employment_type, tech_stack, is_sample
    FROM jobs ORDER BY is_sample, CASE WHEN is_sample = 1 THEN id ELSE -id END
  `,
    )
    .all() as JobSummaryRow[];
  return rows.map(toSummary);
}

/** Reads a job's full details by ID, or returns undefined when no job matches. */
export function findJob(id: number): Job | undefined {
  const row = openDatabase().prepare("SELECT * FROM jobs WHERE id = ?").get(id) as
    JobRow | undefined;
  if (!row) return;
  return {
    ...toSummary(row),
    description: row.description,
    responsibilities: JSON.parse(row.responsibilities) as string[],
    requirements: JSON.parse(row.requirements) as string[],
  };
}

/** Inserts a validated job with bound parameters and returns its new SQLite ID. */
export function createJob(job: NewJob): number {
  const result = openDatabase()
    .prepare(
      `
    INSERT INTO jobs (title, location, employment_type, tech_stack, description, responsibilities, requirements)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `,
    )
    .run(
      job.title,
      job.location,
      job.employmentType,
      JSON.stringify(job.techStack),
      job.description,
      JSON.stringify(job.responsibilities),
      JSON.stringify(job.requirements),
    );
  return Number(result.lastInsertRowid);
}
