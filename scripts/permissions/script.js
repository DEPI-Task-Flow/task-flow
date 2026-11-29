const members = [
  {
    id: 1,
    initials: "AR",
    name: "Alex Rivera",
    email: "alex.rivera@contoso.com",
    role: "Owner",
    status: "Active",
    team: "Executive / Architecture",
    detail: "Primary Workspace Lead",
    joined: "Jan 12, 2023",
    you: true
  },
  {
    id: 2,
    initials: "SC",
    name: "Sarah Chen",
    email: "sarah.chen@contoso.com",
    role: "Admin",
    status: "Active",
    team: "Cloud Platform",
    detail: "",
    joined: "Mar 04, 2023"
  },
  {
    id: 3,
    initials: "MV",
    name: "Marcus Vance",
    email: "m.vance@contoso.com",
    role: "Member",
    status: "Active",
    team: "Security & IAM",
    detail: "Audit Officer",
    joined: "Jun 19, 2023"
  },
  {
    id: 4,
    initials: "ER",
    name: "Elena Rostova",
    email: "e.rostova@contoso.com",
    role: "Member",
    status: "Active",
    team: "Core Platform Engineering",
    detail: "Kernel & Runtime",
    joined: "Aug 22, 2023"
  },
  {
    id: 5,
    initials: "DK",
    name: "David Kim",
    email: "d.kim@contoso.com",
    role: "Admin",
    status: "Active",
    team: "Frontend & Design Systems",
    detail: "Design Principal",
    joined: "Nov 01, 2023"
  },
  {
    id: 6,
    initials: "PS",
    name: "Priyanshu Sharma",
    email: "p.sharma@contoso.com",
    role: "Member",
    status: "Pending Invite",
    team: "AI Workspace Copilot",
    detail: "Invitation token sent",
    joined: "Yesterday"
  },
  {
    id: 7,
    initials: "LT",
    name: "Lisa Tanaka",
    email: "l.tanaka@contoso.com",
    role: "Viewer",
    status: "Active",
    team: "FinOps & Compliance",
    detail: "Read-only telemetry",
    joined: "Feb 14, 2024"
  },
  {
    id: 8,
    initials: "JM",
    name: "Jordan Miller",
    email: "j.miller@contoso.com",
    role: "Viewer",
    status: "Pending Invite",
    team: "Logistics & Telemetry",
    detail: "Regional Auditor",
    joined: "3 days ago"
  }
];

const tableBody = document.getElementById("memberTableBody");
const searchInput = document.getElementById("memberSearch");
const roleFilter = document.getElementById("roleFilter");
const statusFilter = document.getElementById("memberStatusFilter");
const sortSelect = document.getElementById("memberSort");

const pageSize = 8;
let currentPage = 1;
let nextId = 9;
let memberTotal = 148;
let pendingTotal = 9;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function initialsFromName(name) {
  return name.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join("");
}

function memberRow(member) {
  const avatarClass =
    member.role === "Owner" ? "dark" :
    member.status === "Pending Invite" ? "orange" :
    member.role === "Admin" ? "" : "gray";

  const roleOptions = ["Owner", "Admin", "Member", "Viewer"]
    .map(role => `<option ${member.role === role ? "selected" : ""}>${role}</option>`)
    .join("");

  const isPending = member.status === "Pending Invite";

  const status = isPending
    ? `<div class="status-cell pending">
         <span>Pending Invite</span>
         <a class="resend-link" href="#resend"
            data-action="resend" data-id="${member.id}">Resend link ›</a>
       </div>`
    : '<div class="status-cell"><span>Active</span></div>';

  const actions = isPending
    ? `<button type="button" data-action="resend" data-id="${member.id}" aria-label="Resend invitation">↗</button>
       <button type="button" data-action="remove" data-id="${member.id}" aria-label="Cancel invitation">×</button>`
    : `<button type="button" data-action="remove" data-id="${member.id}" aria-label="Remove member">♜</button>
       <button type="button" data-action="more" data-id="${member.id}" aria-label="More member options">⋮</button>`;

  return `
    <tr data-member-id="${member.id}">
      <td>
        <div class="member-info">
          <span class="member-avatar ${avatarClass}">${escapeHtml(member.initials)}</span>
          <div class="member-details">
            <div class="member-name-line">
              <span class="member-name">${escapeHtml(member.name)}</span>
              ${member.you ? '<span class="you-tag">You</span>' : ""}
            </div>
            <div class="member-email">${escapeHtml(member.email)}</div>
          </div>
        </div>
      </td>
      <td>
        <select class="form-select role-select ${member.role.toLowerCase()}"
                data-action="role" data-id="${member.id}"
                aria-label="Role for ${escapeHtml(member.name)}">
          ${roleOptions}
        </select>
      </td>
      <td>${status}</td>
      <td>
        <div class="team-cell">
          <strong>${escapeHtml(member.team)}</strong>
          <small>${escapeHtml(member.detail)}</small>
        </div>
      </td>
      <td><span class="joined-date">${escapeHtml(member.joined)}</span></td>
      <td><div class="member-actions">${actions}</div></td>
    </tr>
  `;
}

function filteredMembers() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedRole = roleFilter.value;
  const selectedStatus = statusFilter.value;

  let result = members.filter(member => {
    const searchText =
      `${member.name} ${member.email} ${member.team} ${member.detail}`.toLowerCase();

    const matchesQuery = searchText.includes(query);
    const matchesRole = selectedRole === "all" || member.role === selectedRole;
    const matchesStatus =
      selectedStatus === "all" || member.status === selectedStatus;

    return matchesQuery && matchesRole && matchesStatus;
  });

  if (sortSelect.value === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (sortSelect.value === "role") {
    result.sort((a, b) => a.role.localeCompare(b.role));
  }

  return result;
}

function renderPagination(totalVisible) {
  const pagination = document.getElementById("memberPagination");
  const totalPages = Math.max(1, Math.ceil(memberTotal / pageSize));

  pagination.innerHTML = "";

  function addPage(label, page, disabled = false, active = false) {
    const item = document.createElement("li");
    item.className =
      `page-item${disabled ? " disabled" : ""}${active ? " active" : ""}`;

    item.innerHTML = `<a class="page-link" href="#">${label}</a>`;

    item.querySelector("a").addEventListener("click", event => {
      event.preventDefault();
      if (disabled || active) return;
      currentPage = page;
      render();
    });

    pagination.appendChild(item);
  }

  addPage("‹ Previous", Math.max(1, currentPage - 1), currentPage === 1);

  [1, 2, 3].forEach(page => {
    addPage(String(page), page, false, currentPage === page);
  });

  const dots = document.createElement("li");
  dots.className = "page-item disabled";
  dots.innerHTML = '<span class="page-link">…</span>';
  pagination.appendChild(dots);

  addPage(String(totalPages), totalPages, false, currentPage === totalPages);
  addPage("Next ›", Math.min(totalPages, currentPage + 1), currentPage === totalPages);

  const start = totalVisible === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, memberTotal);

  document.getElementById("memberRange").textContent =
    totalVisible === members.length &&
    !searchInput.value &&
    roleFilter.value === "all" &&
    statusFilter.value === "all"
      ? `Showing ${start}–${Math.min(start + pageSize - 1, memberTotal)} of ${memberTotal} members`
      : `Showing ${totalVisible} matching sample members`;
}

function render() {
  const filtered = filteredMembers();
  const pageItems = currentPage === 1 ? filtered.slice(0, pageSize) : [];

  tableBody.innerHTML = pageItems.map(memberRow).join("");

  document.getElementById("noMembers")
    .classList.toggle("d-none", filtered.length > 0);

  renderPagination(filtered.length);

  document.getElementById("memberTotal").textContent = memberTotal;
  document.getElementById("pendingTotal").textContent = pendingTotal;
}

[searchInput, roleFilter, statusFilter, sortSelect].forEach(control => {
  control.addEventListener(control === searchInput ? "input" : "change", () => {
    currentPage = 1;
    render();
  });
});

document.getElementById("clearFilters").addEventListener("click", () => {
  searchInput.value = "";
  roleFilter.value = "all";
  statusFilter.value = "all";
  sortSelect.value = "recent";
  currentPage = 1;
  render();
});

tableBody.addEventListener("change", event => {
  if (event.target.matches('[data-action="role"]')) {
    const member = members.find(item => item.id === Number(event.target.dataset.id));
    if (member) member.role = event.target.value;
    render();
  }
});

tableBody.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  if (!control) return;

  event.preventDefault();

  const member = members.find(item => item.id === Number(control.dataset.id));
  if (!member) return;

  if (control.dataset.action === "remove") {
    if (member.status === "Pending Invite") {
      pendingTotal = Math.max(0, pendingTotal - 1);
    }

    memberTotal = Math.max(0, memberTotal - 1);
    members.splice(members.indexOf(member), 1);
    render();
  }

  if (control.dataset.action === "resend") {
    control.textContent = "Sent";
    control.setAttribute("aria-label", "Invitation resent");
  }
});

document.getElementById("inviteForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("inviteName").value.trim();
  const email = document.getElementById("inviteEmail").value.trim();
  const team = document.getElementById("inviteTeam").value.trim();
  const role = document.getElementById("inviteRole").value;

  if (!name || !email || !team) return;

  members.unshift({
    id: nextId++,
    initials: initialsFromName(name),
    name,
    email,
    role,
    status: "Pending Invite",
    team,
    detail: "Invitation token sent",
    joined: "Just now"
  });

  memberTotal += 1;
  pendingTotal += 1;

  document.getElementById("inviteForm").reset();
  document.getElementById("inviteTeam").value = "Cloud Platform";

  bootstrap.Modal
    .getOrCreateInstance(document.getElementById("inviteModal"))
    .hide();

  statusFilter.value = "all";
  roleFilter.value = "all";
  searchInput.value = "";
  currentPage = 1;
  render();
});

render();