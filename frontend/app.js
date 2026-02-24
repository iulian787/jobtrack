import {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  seedJobsIfEmpty,
  clearAllJobs,
} from "./storage.js";
import {
  renderDashboard,
  renderJobsTable,
  renderJobForm,
  showToast,
  clearErrors,
  showErrors,
} from "./ui.js";
import { fetchJobsMock } from "./mock_api.js";

function getPage() {
  return document.body.dataset.page;
}

function handleDashboard() {
  renderDashboard(getJobs());

  const seedBtn = document.getElementById("seed-data");
  const clearBtn = document.getElementById("clear-data");

  if (seedBtn) {
    seedBtn.addEventListener("click", () => {
      seedJobsIfEmpty();
      renderDashboard(getJobs());
      showToast("Sample data added.");
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (window.confirm("Clear all jobs from localStorage?")) {
        clearAllJobs();
        renderDashboard(getJobs());
        showToast("All data cleared.", "error");
      }
    });
  }
}

function applyFilters(jobs) {
  const searchInput = document.getElementById("search-input");
  const statusFilter = document.getElementById("status-filter");
  const sortFilter = document.getElementById("sort-filter");

  const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const statusValue = statusFilter ? statusFilter.value : "";
  const sortValue = sortFilter ? sortFilter.value : "updated";

  let filtered = [...jobs];

  if (searchTerm) {
    filtered = filtered.filter((job) => {
      return (
        job.company.toLowerCase().includes(searchTerm) ||
        job.title.toLowerCase().includes(searchTerm)
      );
    });
  }

  if (statusValue) {
    filtered = filtered.filter((job) => job.status === statusValue);
  }

  if (sortValue === "applied") {
    filtered.sort((a, b) => {
      return (b.appliedDate || "").localeCompare(a.appliedDate || "");
    });
  } else if (sortValue === "company") {
    filtered.sort((a, b) => a.company.localeCompare(b.company));
  } else {
    filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  return filtered;
}

function bindDeleteButtons() {
  const deleteButtons = document.querySelectorAll("button[data-action='delete']");
  deleteButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const jobId = btn.dataset.id;
      if (!jobId) return;
      if (window.confirm("Delete this job?")) {
        deleteJob(jobId);
        renderJobsTable(applyFilters(getJobs()));
        bindDeleteButtons();
        showToast("Job deleted.", "error");
      }
    });
  });
}

function handleJobsPage() {
  const mockToggle = document.getElementById("mock-toggle");

  const renderWithFilters = (jobs) => {
    renderJobsTable(applyFilters(jobs));
    bindDeleteButtons();
  };

  const loadFromStorage = () => {
    renderWithFilters(getJobs());
  };

  if (mockToggle) {
    mockToggle.addEventListener("change", () => {
      if (mockToggle.value === "on") {
        fetchJobsMock().then((jobs) => {
          renderWithFilters(jobs);
          showToast("Loaded via mocked Fetch.");
        });
      } else {
        loadFromStorage();
      }
    });
  }

  const searchInput = document.getElementById("search-input");
  const statusFilter = document.getElementById("status-filter");
  const sortFilter = document.getElementById("sort-filter");

  [searchInput, statusFilter, sortFilter].forEach((el) => {
    if (el) {
      el.addEventListener("input", () => {
        renderWithFilters(getJobs());
      });
      el.addEventListener("change", () => {
        renderWithFilters(getJobs());
      });
    }
  });

  loadFromStorage();
}

function validateJob(formData) {
  const errors = {};
  if (!formData.company) {
    errors.company = "Company is required.";
  }
  if (!formData.title) {
    errors.title = "Title is required.";
  }
  return errors;
}

function handleJobDetail() {
  const params = new URLSearchParams(window.location.search);
  const jobId = params.get("id");
  const job = jobId ? getJobById(jobId) : null;

  if (jobId && !job) {
    showToast("Job not found.", "error");
  }

  renderJobForm(job);

  const form = document.getElementById("job-form");
  const cancelBtn = document.getElementById("cancel-btn");
  const deleteBtn = document.getElementById("delete-btn");

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrors();

      const formData = {
        company: form.company.value.trim(),
        title: form.title.value.trim(),
        location: form.location.value.trim(),
        status: form.status.value,
        appliedDate: form.appliedDate.value,
        notes: form.notes.value.trim(),
      };

      const errors = validateJob(formData);
      if (Object.keys(errors).length > 0) {
        showErrors(errors);
        showToast("Please fix the errors.", "error");
        return;
      }

      if (job) {
        updateJob(job.id, formData);
        showToast("Job updated.");
      } else {
        createJob(formData);
        showToast("Job created.");
      }

      window.location.href = "jobs.html";
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      window.location.href = "jobs.html";
    });
  }

  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      if (!job) return;
      if (window.confirm("Delete this job?")) {
        deleteJob(job.id);
        window.location.href = "jobs.html";
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const page = getPage();
  if (page === "dashboard") {
    handleDashboard();
  } else if (page === "jobs") {
    handleJobsPage();
  } else if (page === "job-detail") {
    handleJobDetail();
  }
});
