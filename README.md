# Job Tracker (Static)

A simple, beginner-friendly job tracking app built with plain HTML, CSS, and vanilla JavaScript. It runs entirely in the browser using `localStorage` as its database and includes a mocked Fetch API example.

## Screens / Pages
- **Dashboard (`frontend/index.html`)**: Summary cards, recent updates, and dev tools.
- **Jobs List (`frontend/jobs.html`)**: Filterable/sortable table of jobs.
- **Job Detail (`frontend/job_detail.html`)**: Create or edit a job.

## How to Run
- **Open directly**: open `frontend/index.html` in your browser.
- **Optional local server**:
  - Python: `python3 -m http.server` from the `job-tracker` folder, then open `http://localhost:8000/frontend/`.

## Data Model
Stored under `localStorage` key `jobTracker.jobs` as an array of objects:

```
{
  "id": "uuid-or-random-string",
  "company": "Acme Corp",
  "title": "Backend Engineer",
  "location": "Remote",
  "status": "Applied",   // Applied | Phone | Onsite | Offer | Rejected
  "appliedDate": "YYYY-MM-DD",
  "updatedAt": "ISO string",
  "notes": "free text"
}
```

A second key `jobTracker.seeded` prevents reseeding multiple times.

## How Storage Works (localStorage)
The app uses the browser’s `localStorage` as a tiny, persistent database:
- All jobs live in a single JSON array under the key `jobTracker.jobs`.
- On read, the code safely parses JSON and falls back to `[]` if it’s missing or corrupt.
- On write, the entire array is replaced (simple and beginner-friendly).
- `jobTracker.seeded` is a small flag to avoid adding seed data more than once.

Core storage helpers live in `frontend/storage.js`:
- `getJobs()` reads and parses the array.
- `createJob()` adds a job with a generated ID and `updatedAt`.
- `updateJob()` patches a job, then refreshes `updatedAt`.
- `deleteJob()` removes a job by id.

## Suggested Git Workflow
1. `git init`
2. `git checkout -b feature/ui`
3. Make a small change, then:
   - `git add .`
   - `git commit -m "Add dashboard layout"`
   - `git commit -m "Implement localStorage CRUD"`
4. Open a PR (even locally):
   - Title: `Feature: job tracker UI`
   - Description: What changed, how to test, screenshots if relevant.

## Notes for Learners
- HTML semantics are emphasized: forms, tables, and structured sections.
- CSS uses variables and modern layout tools (flexbox and grid).
- JavaScript demonstrates DOM events, rendering, CRUD, and a mocked Fetch API.
