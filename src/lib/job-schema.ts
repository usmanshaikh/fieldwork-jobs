import { z } from "zod";

export const employmentTypes = ["Full-time", "Part-time", "Contract"] as const;
export const maxTechnologyLength = 40;

const jobBullets = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Remove empty items.")
      .max(200, "Use 200 characters or fewer per item."),
  )
  .max(8, "Use up to 8 items per section.")
  .transform((items) => [...new Set(items)]);

const bulletLines = z.string().transform((value, context) => {
  const items = value
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[-*•](?:\s+|$)/, ""))
    .filter(Boolean);
  const result = jobBullets.safeParse(items);
  if (result.success) return result.data;
  context.addIssue({ code: "custom", message: result.error.issues[0].message });
  return z.NEVER;
});

export const jobSchema = z.object({
  title: z.string().trim().min(1, "Enter a job title.").max(120, "Use 120 characters or fewer."),
  location: z.string().trim().min(1, "Enter a location.").max(100, "Use 100 characters or fewer."),
  employmentType: z.enum(employmentTypes, { error: "Select an employment type." }),
  techStack: z
    .array(
      z.string().trim().min(1).max(maxTechnologyLength, "Use up to 40 characters per technology."),
    )
    .min(1, "Enter at least one technology.")
    .max(12, "Enter up to 12 technologies.")
    .transform((items) => [...new Map(items.map((item) => [item.toLowerCase(), item])).values()]),
  description: z
    .string()
    .trim()
    .min(1, "Enter a role overview.")
    .max(5000, "Use 5,000 characters or fewer."),
  responsibilities: jobBullets.default([]),
  requirements: jobBullets.default([]),
});

export const jobFormSchema = jobSchema.extend({
  techStack: z.array(z.string()).transform((items, context) => {
    const result = jobSchema.shape.techStack.safeParse(items);
    if (result.success) return result.data;
    context.addIssue({ code: "custom", message: result.error.issues[0].message });
    return z.NEVER;
  }),
  responsibilities: bulletLines,
  requirements: bulletLines,
});

export type NewJob = z.output<typeof jobSchema>;
export type Job = NewJob & { id: number };
export type JobSummary = Omit<Job, "description" | "responsibilities" | "requirements">;
export type JobErrors = Partial<Record<keyof NewJob, string[]>>;
