const notifications = [
  {
    id: 1,
    group: "today",
    type: "assignment",
    icon: "♙+",
    read: false,
    message: '<strong>Hadeel Al-Mansoor</strong> assigned you to <strong>Setup EF Core Migrations &amp; Multi-Tenant Database Context</strong>',
    tags: ["CLD-1048"],
    project: "PRJ-CLD-102 · Azure Cloud Migration Phase 2",
    time: "10 mins ago",
    task: true
  },
  {
    id: 2,
    group: "today",
    type: "mention",
    icon: "@",
    read: false,
    message: '<strong>Sarah Chen</strong> mentioned you in <strong>CLD-1018</strong>:',
    quote: "“Can you verify the Route53 latency failover config before 2:00 PM EST cutover?”",
    tags: ["CLD-1018"],
    project: "DNS Routing Edge Tier",
    time: "35 mins ago",
    task: true
  },
  {
    id: 3,
    group: "today",
    type: "deadline",
    icon: "◴",
    read: false,
    message: '<strong class="urgent">Approaching Deadline:</strong> Implement Zero-Downtime PostgreSQL Schema Migration <span class="urgent">(due in 3 hours)</span>',
    tags: ["CLD-1024", "Critical Blocker"],
    project: "",
    time: "2 hours ago",
    task: true
  },
  {
    id: 4,
    group: "today",
    type: "status",
    icon: "♢",
    read: false,
    message: '<strong>Marcus Vance</strong> moved CLD-1012 to <strong>In Review</strong> <strong>Infra Gate 1 Production Approval</strong>',
    tags: ["CLD-1012"],
    project: "Compliance &amp; Governance",
    time: "4 hours ago",
    task: true
  },
  {
    id: 5,
    group: "yesterday",
    type: "resolved",
    icon: "✓",
    read: true,
    message: '<strong>Elena Rostova</strong> resolved issue: <strong>Redis Enterprise Cluster timeout on 15k Req/sec spike benchmark</strong>',
    tags: ["PERF-892"],
    project: "Caching Infrastructure",
    time: "Yesterday at 4:15 PM",
    task: false
  },
  {
    id: 6,
    group: "yesterday",
    type: "comment",
    icon: "▱",
    read: false,
    message: '<strong>Liam O’Connor</strong> commented in <strong>Terraform Provider for VPC Peering</strong>',
    quote: "“Applied the staging variables file. Please verify if secret injection succeeds in pipeline #4892.”",
    tags: ["INF-404"],
    project: "Platform Core Engineering",
    time: "Yesterday at 2:30 PM",
    task: true
  },
  {
    id: 7,
    group: "earlier",
    type: "assignment",
    icon: "♧",
    read: true,
    message: '<strong>Sofia Rossi</strong> reassigned task to you: <strong>Audit S3 Bucket CORS Headers for GovCloud Environment</strong>',
    tags: ["SEC-991"],
    project: "PRJ-SEC-401 · Contoso IAM Hardening",
    time: "3 days ago",
    task: true
  },
  {
    id: 8,
    group: "earlier",
    type: "milestone",
    icon: "⚑",
    read: true,
    message: '<strong>Milestone Complete:</strong> Backlog Grooming &amp; Arch Readiness Review finished ahead of schedule',
    tags: ["PRJ-CLD-102", "18 Tasks closed"],
    project: "",
    time: "5 days ago",
    task: false
  }
];

const groups = [
  { id: "today", title: "TODAY", reportedCount: 4 },
  { id: "yesterday", title: "YESTERDAY", reportedCount: 5 },
  { id: "earlier", title: "EARLIER THIS WEEK", reportedCount: 5 }
];

const notificationGroups = document.getElementById("notificationGroups");
const typeFilter = document.getElementById("typeFilter");
const tabs = document.querySelectorAll(".notification-tab");

let activeTab = "all";
let olderHistoryLoaded = false;
let activeNotificationTotal = 11;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function notificationRow(item) {
  const tagMarkup = item.tags
    .map(tag => `<span class="meta-tag">${escapeHtml(tag)}</span>`)
    .join('<span class="meta-separator">•</span>');

  const projectMarkup = item.project
    ? `<span class="meta-separator">•</span><span class="meta-project">${item.project}</span>`
    : "";

  const quoteMarkup = item.quote
    ? `<span class="notification-quote">${escapeHtml(item.quote)}</span>`
    : "";

  const taskMarkup = item.task
    ? '<a class="view-task" href="#task">View Task ›</a>'
    : "";

  const actionLabel = item.read ? "Mark as unread" : "Mark as read";
  const actionIcon = item.read ? "↗" : "✓";

  return `
    <article class="notification-row ${item.read ? "is-read" : ""}" data-id="${item.id}">
      <span class="unread-dot" aria-hidden="true"></span>
      <span class="notification-icon ${escapeHtml(item.type)}" aria-hidden="true">
        ${item.icon}
      </span>
      <div class="notification-copy">
        <p class="notification-message">${item.message}</p>
        ${quoteMarkup}
        <div class="notification-meta">
          ${tagMarkup}${projectMarkup}
          <span class="meta-separator">•</span>
          <span>${escapeHtml(item.time)}</span>
        </div>
      </div>
      <div class="notification-actions">
        ${taskMarkup}
        <button
          class="row-action"
          type="button"
          data-action="toggle-read"
          aria-label="${actionLabel}"
          title="${actionLabel}"
        >${actionIcon}</button>
      </div>
    </article>
  `;
}

function visibleItems() {
  return notifications.filter(item => {
    const matchesTab = activeTab === "all" || !item.read;
    const matchesType =
      typeFilter.value === "all" || item.type === typeFilter.value;

    return matchesTab && matchesType;
  });
}

function updateCounts() {
  const unread = notifications.filter(item => !item.read).length;

  document.getElementById("unreadCount").textContent = `${unread} UNREAD`;
  document.getElementById("unreadCount")
    .classList.toggle("d-none", unread === 0);

  document.getElementById("unreadTabCount").textContent = `(${unread})`;
  document.getElementById("activeNotificationCount").textContent =
    activeNotificationTotal;
}

function render() {
  const items = visibleItems();

  notificationGroups.innerHTML = groups.map(group => {
    const groupItems = items.filter(item => item.group === group.id);
    if (!groupItems.length) return "";

    return `
      <section class="notification-group"
               data-group="${group.id}"
               aria-label="${group.title}">
        <div class="group-heading">
          <div>
            <strong>${group.title}</strong>
            <span class="group-count">${group.reportedCount} updates</span>
          </div>
          <button
            class="mark-group-button"
            type="button"
            data-action="mark-group"
            data-group-id="${group.id}"
          >Mark group read</button>
        </div>
        <div class="group-list">
          ${groupItems.map(notificationRow).join("")}
        </div>
      </section>
    `;
  }).join("");

  document.getElementById("emptyState")
    .classList.toggle("d-none", items.length > 0);

  updateCounts();
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    activeTab = tab.dataset.tab;

    tabs.forEach(item => {
      const selected = item === tab;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-selected", String(selected));
    });

    render();
  });
});

typeFilter.addEventListener("change", render);

document.getElementById("markAllRead").addEventListener("click", () => {
  notifications.forEach(item => {
    item.read = true;
  });

  render();
});

document.getElementById("compactToggle").addEventListener("click", event => {
  const compactMode = document.body.classList.toggle("compact-mode");
  event.currentTarget.setAttribute("aria-pressed", String(compactMode));
});

notificationGroups.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "toggle-read") {
    const row = button.closest(".notification-row");
    const item = notifications.find(
      notification => notification.id === Number(row.dataset.id)
    );

    if (item) item.read = !item.read;
    render();
  }

  if (button.dataset.action === "mark-group") {
    notifications
      .filter(item => item.group === button.dataset.groupId)
      .forEach(item => {
        item.read = true;
      });

    render();
  }
});

document.getElementById("loadOlder").addEventListener("click", event => {
  if (olderHistoryLoaded) return;

  notifications.push(
    {
      id: 9,
      group: "earlier",
      type: "comment",
      icon: "▱",
      read: true,
      message: '<strong>Priya Shah</strong> commented on <strong>Quarterly Access Review</strong>',
      quote: "“The access list is ready for final review.”",
      tags: ["SEC-741"],
      project: "Identity Governance",
      time: "6 days ago",
      task: true
    },
    {
      id: 10,
      group: "earlier",
      type: "status",
      icon: "♢",
      read: true,
      message: '<strong>Daniel Kim</strong> moved <strong>Search Index Refresh</strong> to Completed',
      tags: ["PLT-511"],
      project: "Platform Reliability",
      time: "8 days ago",
      task: true
    },
    {
      id: 11,
      group: "earlier",
      type: "milestone",
      icon: "⚑",
      read: true,
      message: '<strong>Milestone Complete:</strong> API contract review approved',
      tags: ["API-204"],
      project: "Public API Version 2",
      time: "10 days ago",
      task: false
    }
  );

  olderHistoryLoaded = true;
  activeNotificationTotal += 3;
  event.currentTarget.textContent = "Older history loaded";
  event.currentTarget.disabled = true;
  render();
});

render();