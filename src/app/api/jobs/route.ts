import { z } from "zod";
import { jobSchema } from "../../../lib/job-schema.ts";
import { createJob } from "../../../lib/jobs-db.ts";

const maxBodyBytes = 64 * 1024;
const invalidJson = "Send the job as valid JSON.";

/** Reads JSON in chunks and returns an error response if the body is invalid or too large. */
async function readJobBody(request: Request): Promise<{ body: unknown } | Response> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return Response.json({ message: "Send the job as application/json." }, { status: 415 });
  }
  if (!request.body) return Response.json({ message: invalidJson }, { status: 400 });

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytesRead = 0;
  let json = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > maxBodyBytes) {
        void reader.cancel().catch(() => {});
        return Response.json(
          { message: "The job exceeds the 64 KiB request limit." },
          { status: 413 },
        );
      }
      json += decoder.decode(value, { stream: true });
    }

    return { body: JSON.parse(json + decoder.decode()) };
  } catch {
    return Response.json({ message: invalidJson }, { status: 400 });
  } finally {
    reader.releaseLock();
  }
}

/** Validates a job submission, saves it to SQLite, and returns its ID with a 201 response. */
export async function POST(request: Request) {
  const payload = await readJobBody(request);
  if (payload instanceof Response) return payload;

  const result = jobSchema.safeParse(payload.body);
  if (!result.success) {
    return Response.json(
      {
        message: "Check the highlighted fields.",
        errors: z.flattenError(result.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const id = createJob(result.data);
    return Response.json({ id }, { status: 201, headers: { Location: `/jobs/${id}` } });
  } catch (error) {
    console.error("Could not save the job", error);
    return Response.json({ message: "Couldn’t save the job. Try again." }, { status: 500 });
  }
}
