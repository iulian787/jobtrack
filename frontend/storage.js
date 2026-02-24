// All jobs are stored in localStorage as a single JSON array.
const STORAGE_KEY = "jobTracker.jobs";
// Prevents reseeding multiple times.
const SEEDED_KEY = "jobTracker.seeded";

const STATUSES = ["Applied", "Phone", "Onsite", "Offer", "Rejected"];

// Parse JSON safely; return [] if missing or invalid.
function safeParse(value) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

// Generate IDs using the Web Crypto API when available.
function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `job_${Math.random().toString(36).slice(2, 10)}_${Date.now()}`;
}

// Persist the full array back to localStorage.
function saveJobs(jobs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

// Read and return all jobs (safe on empty/corrupt storage).
export function getJobs() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  return safeParse(raw);
}

// Find a single job by id.
export function getJobById(id) {
  const jobs = getJobs();
  return jobs.find((job) => job.id === id) || null;
}

// Create a new job from partial data and append to storage.
export function createJob(jobPartial) {
  const jobs = getJobs();
  const now = new Date().toISOString();

  const job = {
    id: generateId(),
    company: jobPartial.company || "",
    title: jobPartial.title || "",
    location: jobPartial.location || "",
    status: STATUSES.includes(jobPartial.status) ? jobPartial.status : "Applied",
    appliedDate: jobPartial.appliedDate || "",
    updatedAt: now,
    notes: jobPartial.notes || "",
  };

  jobs.push(job);
  saveJobs(jobs);
  return job;
}

// Update a job by id with a patch object.
export function updateJob(id, patch) {
  const jobs = getJobs();
  const index = jobs.findIndex((job) => job.id === id);
  if (index === -1) {
    return null;
  }

  const updated = {
    ...jobs[index],
    ...patch,
    status: STATUSES.includes(patch.status) ? patch.status : jobs[index].status,
    updatedAt: new Date().toISOString(),
  };

  jobs[index] = updated;
  saveJobs(jobs);
  return updated;
}

// Delete a job by id. Returns true if a job was removed.
export function deleteJob(id) {
  const jobs = getJobs();
  const next = jobs.filter((job) => job.id !== id);
  if (next.length === jobs.length) {
    return false;
  }
  saveJobs(next);
  return true;
}

// Seed sample jobs only once (or when storage is empty).
export function seedJobsIfEmpty() {
  const alreadySeeded = localStorage.getItem(SEEDED_KEY);
  const jobs = getJobs();
  if (alreadySeeded || jobs.length > 0) {
    return;
  }

  const seedData = [
    {
      company: "Acme Corp",
      title: "Backend Engineer",
      location: "Remote",
      status: "Applied",
      appliedDate: "2026-02-02",
      notes: "Sent resume via referral.",
    },
    {
      company: "Northwind Labs",
      title: "Full Stack Developer",
      location: "Austin, TX",
      status: "Phone",
      appliedDate: "2026-01-20",
      notes: "Recruiter call scheduled.",
    },
    {
      company: "Blue Finch",
      title: "Frontend Engineer",
      location: "New York, NY",
      status: "Onsite",
      appliedDate: "2026-01-10",
      notes: "Onsite loop next week.",
    },
    {
      company: "Solaris Health",
      title: "Software Engineer",
      location: "Remote",
      status: "Offer",
      appliedDate: "2025-12-15",
      notes: "Offer received, reviewing details.",
    },
    {
      company: "Greenline Logistics",
      title: "Platform Engineer",
      location: "Chicago, IL",
      status: "Rejected",
      appliedDate: "2025-12-05",
      notes: "Rejection after onsite.",
    },
    {
      company: "Nimbus Analytics",
      title: "Data Engineer",
      location: "Boston, MA",
      status: "Applied",
      appliedDate: "2026-02-18",
      notes: "Applied through careers page.",
    },
    {
      company: "Aurora Retail",
      title: "QA Engineer",
      location: "Remote",
      status: "Phone",
      appliedDate: "2026-02-08",
      notes: "Follow up email sent.",
    },
    {
      company: "Cedar Systems",
      title: "DevOps Engineer",
      location: "Seattle, WA",
      status: "Applied",
      appliedDate: "2026-02-12",
      notes: "Waiting for response.",
    },
  ];

  seedData.forEach((job) => createJob(job));
  localStorage.setItem(SEEDED_KEY, "true");
}

// Developer utility to clear all storage keys used by the app.
export function clearAllJobs() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(SEEDED_KEY);
}

export { STATUSES };
