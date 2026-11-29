const projects = [
  {
    key: "PRJ-CLD-102",
    status: "Active",
    title: "Azure Cloud Migration Phase 2",
    description: "Federated tenant reparenting, zero-downtime database cutover, and cloud readiness.",
    progress: 75, done: 46, total: 59,
    members: ["SD", "DR", "AF"], extra: 4, due: "Due Oct 24"
  },
  {
    key: "PRJ-SEC-441",
    status: "Active",
    title: "Customer Identity & Access (IAM)",
    description: "SAML 2.0 and FIDO2 biometric authentication rollout, privileged access.",
    progress: 92, done: 71, total: 77,
    members: ["ML", "ER"], extra: 2, due: "Due Oct 12"
  },
  {
    key: "PRJ-OPS-811",
    status: "Active",
    title: "Global Supply Chain Telemetry",
    description: "Real-time edge ingestion nodes for distribution logistics and tracking.",
    progress: 43, done: 29, total: 64,
    members: ["JW", "TE", "LR"], extra: 6, due: "Due Nov 15"
  },
  {
    key: "PRJ-DSN-305",
    status: "Active",
    title: "Design System v3.0 Web Components",
    description: "Framework-agnostic enterprise UI tokens, WCAG 2.2 AAA accessibility.",
    progress: 60, done: 48, total: 80,
    members: ["CC", "KF", "TT"], extra: 3, due: "Due Oct 31"
  },
  {
    key: "PRJ-FIN-790",
    status: "Completed",
    title: "Q3 Financial Audit & SOX Compliance",
    description: "Verification of cross-border ledger entries, automated capital reporting.",
    progress: 100, done: 112, total: 112,
    members: ["RS", "JH"], extra: 0, due: "Archived Sep 30"
  },
  {
    key: "PRJ-NND-920",
    status: "Planning",
    title: "NextGen AI Workspace Copilot",
    description: "Context-aware LLM agents for task assignment suggestions and workflow.",
    progress: 15, done: 6, total: 40,
    members: ["AT", "ML", "KS"], extra: 0, due: "Target Q1 ’25"
  },
  {
    key: "PRJ-PLT-550",
    status: "Active",
    title: "Billing Engine High-Throughput Redesign",
    description: "Sub-second invoice ledger synchronization, multi-currency support.",
    progress: 83, done: 68, total: 82,
    members: ["FZ", "RG", "OC"], extra: 5, due: "Due Nov 02"
  },
  {
    key: "PRJ-MOB-208",
    status: "In Review",
    title: "Mobile SDK Enterprise Release 4.2",
    description: "Unified Swift and Kotlin core libraries, background sync battery.",
    progress: 89, done: 51, total: 58,
    members: ["NL", "LB", "SG"], extra: 0, due: "Release Tagged"
  },
  {
    key: "PRJ-DAT-613",
    status: "Active",
    title: "Customer Data Platform",
    description: "Unify customer profiles and event streams across business units.",
    progress: 38, done: 19, total: 50,
    members: ["EM", "PK", "JA"], extra: 4, due: "Due Dec 08"
  },
  {
    key: "PRJ-API-472",
    status: "In Review",
    title: "Public API Version 2",
    description: "Updated developer experience, API documentation, and migration tools.",
    progress: 96, done: 48, total: 50,
    members: ["YC", "BM"], extra: 2, due: "Due Dec 11"
  },
  {
    key: "PRJ-HR-184",
    status: "Planning",
    title: "People Operations Portal",
    description: "Self-service tools for internal requests and employee resources.",
    progress: 12, done: 3, total: 25,
    members: ["LM", "GH"], extra: 1, due: "Target Jan ’26"
  },
  {
    key: "PRJ-SEC-228",
    status: "In Review",
    title: "Zero Trust Network Access",
    description: "Modernize network access controls for distributed teams.",
    progress: 87, done: 52, total: 60,
    members: ["AB", "CZ", "DM"], extra: 3, due: "Due Dec 18"
  }
];

const grid = document.getElementById("projectGrid");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");
const pagination = document.getElementById("pagination");
const workspaceSelect = document.getElementById("workspaceSelect");

const pageSize = 8;
let currentPage = 1;

function selectedWorkspaceName() {
  return workspaceSelect.selectedOptions[0].textContent.replace(" (Default)", "");
}

function syncWorkspaceLabels() {
  document.getElementById("breadcrumbWorkspace").textContent =
    selectedWorkspaceName();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function projectCard(project) {
  const people = project.members.map(member =>
    `<span class="member-avatar">${escapeHtml(member)}</span>`
  ).join("");

  const extra = project.extra
    ? `<span class="member-more">+${project.extra}</span>`
    : "";

  const completedCard = project.status === "Completed"
    ? " completed-card"
    : "";

  return `
    <article class="project-card${completedCard}">
      <div class="project-card-main">
        <div class="project-card-top">
          <span class="project-key">${escapeHtml(project.key)}</span>
          <span class="status-badge ${statusClass(project.status)}">
            ${escapeHtml(project.status)}
          </span>
        </div>

        <h2 class="project-title">${escapeHtml(project.title)}</h2>
        <p class="project-description">${escapeHtml(project.description)}</p>

        <div class="progress-label">
          <span>Progress</span>
          <span>${project.progress}%</span>
        </div>

        <div
          class="progress"
          role="progressbar"
          aria-label="${escapeHtml(project.title)} progress"
          aria-valuenow="${project.progress}"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div class="progress-bar" style="width: ${project.progress}%"></div>
        </div>

        <div class="tasks-complete">
          ${project.done} / ${project.total} Tasks Completed
        </div>

        <div class="project-meta">
          <div class="avatar-stack" aria-label="Project team">
            ${people}${extra}
          </div>
          <span class="due-date">${escapeHtml(project.due)}</span>
        </div>
      </div>

      <div class="project-card-footer">
        <a class="board-link" href="#${escapeHtml(project.key.toLowerCase())}">
          Open Board ›
        </a>
        <div class="card-actions">
          <button type="button" aria-label="Project settings" title="Project settings">☷</button>
          <button type="button" aria-label="More options" title="More options">⋯</button>
        </div>
      </div>
    </article>
  `;
}

function filteredProjects() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  let filtered = projects.filter(project => {
    const matchesText =
      `${project.title} ${project.key}`.toLowerCase().includes(query);
    const matchesStatus =
      selectedStatus === "All" || project.status === selectedStatus;

    return matchesText && matchesStatus;
  });

  if (sortSelect.value === "name") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (sortSelect.value === "progress") {
    filtered.sort((a, b) => b.progress - a.progress);
  }

  return filtered;
}

function renderPagination(total, pageCount) {
  pagination.innerHTML = "";

  function addPage(label, page, disabled = false, active = false) {
    const item = document.createElement("li");
    item.className =
      `page-item${disabled ? " disabled" : ""}${active ? " active" : ""}`;

    item.innerHTML = `
      <a class="page-link" href="#"
         ${disabled ? 'tabindex="-1" aria-disabled="true"' : ""}>
        ${label}
      </a>
    `;

    item.querySelector("a").addEventListener("click", event => {
      event.preventDefault();
      if (disabled || active) return;

      currentPage = page;
      render();
    });

    pagination.appendChild(item);
  }

  addPage("Previous", Math.max(1, currentPage - 1), currentPage === 1);

  for (let page = 1; page <= pageCount; page += 1) {
    addPage(String(page), page, false, page === currentPage);
  }

  addPage("Next", Math.min(pageCount, currentPage + 1), currentPage === pageCount);

  const start = total ? (currentPage - 1) * pageSize + 1 : 0;
  const end = Math.min(currentPage * pageSize, total);

  document.getElementById("paginationSummary").textContent =
    `Showing ${start}–${end} of ${total} projects in ${selectedWorkspaceName()}`;
}

function render() {
  const filtered = filteredProjects();
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));

  currentPage = Math.min(currentPage, pageCount);

  const pageProjects = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  grid.innerHTML = pageProjects.map(projectCard).join("");

  document.getElementById("noProjects")
    .classList.toggle("d-none", filtered.length > 0);

  grid.classList.toggle("d-none", filtered.length === 0);
  renderPagination(filtered.length, pageCount);

  document.getElementById("activeCount").textContent = projects.length;
  document.getElementById("activeProjectLabel").textContent =
    `${projects.length} Active Projects`;
}

searchInput.addEventListener("input", () => {
  currentPage = 1;
  render();
});

statusFilter.addEventListener("change", () => {
  currentPage = 1;
  render();
});

sortSelect.addEventListener("change", () => {
  currentPage = 1;
  render();
});

workspaceSelect.addEventListener("change", () => {
  syncWorkspaceLabels();
  currentPage = 1;
  render();
});

document.getElementById("newProjectForm").addEventListener("submit", event => {
  event.preventDefault();

  const title = document.getElementById("projectNameInput").value.trim();
  const key = document.getElementById("projectKeyInput").value.trim().toUpperCase();
  const status = document.getElementById("projectStatusInput").value;

  if (!title || !key) return;

  projects.unshift({
    key,
    status,
    title,
    description: "New project workspace. Add a description to share more details with your team.",
    progress: 0,
    done: 0,
    total: 0,
    members: ["AR"],
    extra: 0,
    due: "No due date"
  });

  document.getElementById("newProjectForm").reset();

  bootstrap.Modal
    .getOrCreateInstance(document.getElementById("newProjectModal"))
    .hide();

  statusFilter.value = "All";
  searchInput.value = "";
  currentPage = 1;
  render();
});

document.getElementById("notificationButton").addEventListener("click", event => {
  document.getElementById("notificationDot").hidden = true;
  event.currentTarget.setAttribute(
    "aria-label",
    "Notifications, no unread updates"
  );
});

syncWorkspaceLabels();
render();