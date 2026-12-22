# Fieldwork Studio Jobs

A small job board for a fictional UK digital agency, built with Next.js App Router, TypeScript, SCSS Modules, React Hook Form, Zod, and SQLite.

[Live preview](https://fieldwork-jobs-production.up.railway.app/)

## Run locally

Use Node.js 24.4 or newer and npm.

```bash
npm i
npm run dev
```

Open [localhost:3000](http://localhost:3000). The first request creates `.data/fieldwork.sqlite` and seeds it from the 50 sample roles in `src/data/jobs.json`. New listings persist between restarts. The database is created locally and is excluded from version control.

## Deploy on Railway

1. Connect the GitHub repo to a Railway service. Railpack reads `.node-version` and uses the existing build and start scripts.
2. Attach a persistent volume to the app service at `/data`. The app automatically puts `fieldwork.sqlite` on the mounted volume and seeds an empty database with 50 jobs.
3. Generate a domain under **Settings → Public Networking**.

To set a database path explicitly, use the service’s **Variables** tab and add `FIELDWORK_DB_PATH=/data/fieldwork.sqlite`. This takes priority over the volume’s detected path. [Railway variables](https://docs.railway.com/variables) · [Railway volumes](https://docs.railway.com/volumes)

## Try the job board

1. Search for **Engineer** on Open roles, then check **React** and **Bristol**. Open a result and use **Back to open roles**.
2. On Job detail, open **Apply to this role** and try submitting with an empty email, then with a valid one.
3. Use **Add job** to create a listing. Check that its detail page opens after saving and that the new role appears in Open roles.
4. Search for a title that matches no roles to see the empty state.

## Additional features

- **Filters and pagination.** Location and tech stack use checkbox dropdowns with multiple selections. A job can match any selection within a filter, and the filters work together. Remove individual selections with their chips or use **Clear filters** to reset the list. Results show six jobs per page, and returning from a detail page restores the filters and page.
- **Add Job inputs.** Pick a location, including **Remote**, or enter a new city or region. Search existing technologies or add new ones as removable chips. Enter an overview and optional responsibilities and requirements, with one bullet item per line.
- **Application and save feedback.** The Apply modal validates details in the browser and shows a confirmation. Saving a new listing opens its detail page with a **Job added** toast.
- **Interface details.** The list and detail page share a shimmer that respects reduced-motion settings. The header logo and browser favicon use the same Fieldwork Studio mark.

## Test

```bash
npm test
```

The API tests use an isolated SQLite database to check validation, request limits, and persistence. The list tests cover combined filters, pagination, and restoring the results view from a job detail link.

## Project layout

| Location                     | Purpose                                                 |
| ---------------------------- | ------------------------------------------------------- |
| `src/app/page.tsx`           | Open roles at `/`                                       |
| `src/app/jobs/[id]/page.tsx` | Job detail at `/jobs/1`, `/jobs/2`, and so on           |
| `src/app/jobs/new/page.tsx`  | Add Job at `/jobs/new`                                  |
| `src/app/api/jobs/route.ts`  | Validates and saves jobs at `POST /api/jobs`            |
| `src/components/`            | React UI for the list, form, modal, and shared controls |
| `src/lib/`                   | SQLite queries, job schemas, and filter URL helpers     |
| `src/styles/`                | Component styles and shared theme tokens                |

## Implementation notes

- The list and detail pages read SQLite on the server. Search, filters, and pagination run in the browser, with their state in the URL.
- SQLite uses prepared statements with bound parameters for job lookups and inserts. `POST /api/jobs` enforces a 64 KiB request limit and validates the fields with Zod before saving.
- Loading on the list and detail pages uses a 450 ms minimum so the shimmer is visible during a local review.
- The colour, spacing, and typography tokens live in `src/styles/theme.scss`. The two bundled font imports are in `src/app/layout.tsx`.

## With more time

- Add sign-in with separate permissions for staff and applicants. Staff could post, edit, close, or delete job listings.
- Let applicants submit applications from their accounts and track their status. Send a confirmation email once an application is saved.
- Move job listings, accounts, and applications to PostgreSQL and manage the schema and queries with Prisma.
- Move job filtering and pagination to the database as the list grows, using cursor pagination to fetch the next set of matching roles.
- Add end-to-end browser tests for publishing a job, finding it through the filters, and submitting an application.

**Time spent:** About 4 hours, including Stitch design, implementation, testing, and refinements.
