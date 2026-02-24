import { STATUSES } from "./storage.js";

function formatDate(isoDate) {
  if (!isoDate) return "-";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString();
}

export function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast ${type}`;
  setTimeout(() => {
    toast.className = "toast";
  }, 2200);
}

export function renderDashboard(jobs) {
  const total = jobs.length;
  const counts = STATUSES.reduce((acc, status) => {
    acc[status] = jobs.filter((job) => job.status === status).length;
    return acc;
  }, {});

  const setValue = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setValue("count-total", total);
  setValue("count-applied", counts.Applied || 0);
  setValue("count-phone", counts.Phone || 0);
  setValue("count-onsite", counts.Onsite || 0);
  setValue("count-offer", counts.Offer || 0);
  setValue("count-rejected", counts.Rejected || 0);

  const recentList = document.getElementById("recent-updates");
  const recentEmpty = document.getElementById("recent-empty");
  if (recentList) {
    recentList.innerHTML = "";
    const recent = [...jobs]
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 5);

    if (recent.length === 0 && recentEmpty) {
      recentEmpty.style.display = "block";
      return;
    }
    if (recentEmpty) recentEmpty.style.display = "none";

    recent.forEach((job) => {
      const li = document.createElement("li");
      li.textContent = `${job.company} — ${job.title} (${job.status})`;
      recentList.appendChild(li);
    });
  }
}

export function renderJobsTable(jobs) {
  const tbody = document.getElementById("jobs-tbody");
  const emptyState = document.getElementById("empty-state");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (jobs.length === 0) {
    if (emptyState) emptyState.style.display = "block";
    return;
  }

  if (emptyState) emptyState.style.display = "none";

  jobs.forEach((job) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${job.company}</td>
      <td>${job.title}</td>
      <td>${job.location || "-"}</td>
      <td><span class="status-pill">${job.status}</span></td>
      <td>${job.appliedDate || "-"}</td>
      <td>${formatDate(job.updatedAt)}</td>
      <td>
        <a href="job_detail.html?id=${job.id}">View/Edit</a>
        <button type="button" class="secondary" data-action="delete" data-id="${job.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

export function renderJobForm(job) {
  const formTitle = document.getElementById("form-title");
  const deleteBtn = document.getElementById("delete-btn");

  if (job) {
    if (formTitle) formTitle.textContent = "Edit Job";
    if (deleteBtn) deleteBtn.style.display = "inline-block";

    const fields = {
      company: job.company,
      title: job.title,
      location: job.location,
      status: job.status,
      appliedDate: job.appliedDate,
      notes: job.notes,
    };

    Object.entries(fields).forEach(([id, value]) => {
      const input = document.getElementById(id);
      if (input) input.value = value || "";
    });
  } else {
    if (formTitle) formTitle.textContent = "Add Job";
    if (deleteBtn) deleteBtn.style.display = "none";
  }
}

export function clearErrors() {
  const companyError = document.getElementById("company-error");
  const titleError = document.getElementById("title-error");
  if (companyError) companyError.textContent = "";
  if (titleError) titleError.textContent = "";
}

export function showErrors(errors) {
  if (errors.company) {
    const companyError = document.getElementById("company-error");
    if (companyError) companyError.textContent = errors.company;
  }
  if (errors.title) {
    const titleError = document.getElementById("title-error");
    if (titleError) titleError.textContent = errors.title;
  }
}
