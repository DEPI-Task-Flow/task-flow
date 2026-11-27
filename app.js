(function () {
  "use strict";

  var STORAGE_KEY = "taskflow_kanban_panel2_v1";
  var TODAY_ISO = "2025-10-24";

  var COLUMNS = [
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "in-review", title: "In Review" },
    { id: "done", title: "Done" }
  ];

  var PHASES = [
    { id: "phase-1", title: "Phase 1: Core Infrastructure" },
    { id: "phase-2", title: "Phase 2: Data Persistence" },
    { id: "phase-3", title: "Phase 3: Observability & Go-Live" }
  ];

  var DEFAULT_MILESTONES = [
    {
      id: "MS-INFRA-1",
      phaseId: "phase-1",
      title: "Infra Gate 1 Approval",
      shortLabel: "Infra Gate 1",
      date: "2025-10-26",
      assigneeId: "SC",
      critical: true,
      dependsOn: "CLD-1018",
      iconType: "diamond"
    },
    {
      id: "MS-GOLIVE",
      phaseId: "phase-3",
      title: "Production Go-Live Readiness",
      shortLabel: "",
      date: "2025-11-12",
      assigneeId: "AR",
      critical: false,
      dependsOn: "CLD-1012",
      iconType: "badge"
    }
  ];

  var TEAM_MEMBERS = {
    AR: "Alex Rivera",
    SC: "Sarah Chen",
    MV: "Marcus Vance",
    ER: "Elena Rostova"
  };

  var PRIORITY_RANK = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3
  };

  var SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var FULL_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  var SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  /* =========================================================
     UTC Date Helpers
     ========================================================= */
  function parseIso(iso) {
    var parts = String(iso || TODAY_ISO).split("-");
    return new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
  }

  function toIso(date) {
    var y = date.getUTCFullYear();
    var m = String(date.getUTCMonth() + 1).padStart(2, "0");
    var d = String(date.getUTCDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function addDaysIso(iso, delta) {
    var d = parseIso(iso);
    d.setUTCDate(d.getUTCDate() + delta);
    return toIso(d);
  }

  function diffDaysIso(aIso, bIso) {
    var a = parseIso(aIso).getTime();
    var b = parseIso(bIso).getTime();
    return Math.round((b - a) / 86400000);
  }

  function formatShortDate(iso) {
    var d = parseIso(iso);
    return SHORT_MONTHS[d.getUTCMonth()] + " " + String(d.getUTCDate()).padStart(2, "0");
  }

  function formatRangeHeader(startIso, endIso) {
    var s = parseIso(startIso);
    var e = parseIso(endIso);
    var sStr = SHORT_MONTHS[s.getUTCMonth()] + " " + String(s.getUTCDate()).padStart(2, "0");
    var eStr = SHORT_MONTHS[e.getUTCMonth()] + " " + String(e.getUTCDate()).padStart(2, "0");
    return sStr + " \u2013 " + eStr + ", " + e.getUTCFullYear();
  }

  /* =========================================================
     Default Tasks & State Hydration
     ========================================================= */
  function createDefaultTasks() {
    return [
      {
        id: "CLD-1024",
        status: "todo",
        priority: "Critical",
        title: "Implement Zero-Downtime PostgreSQL Schema Migration",
        tags: ["Database", "Migration"],
        subtasksDone: 4,
        subtasksTotal: 6,
        subtasksLabel: "4/6 subtasks",
        showProgressBar: false,
        dueLabel: "Yesterday",
        overdue: true,
        commentsCount: 3,
        attachmentsCount: 2,
        assigneeId: "AR",
        showInGantt: true,
        phaseId: "phase-2",
        ganttOrder: 1,
        startDate: "2025-10-21",
        endDate: "2025-10-27",
        ganttProgress: 45,
        ganttVisual: "progress",
        critical: true,
        dependsOn: null
      },
      {
        id: "CLD-1029",
        status: "todo",
        priority: "High",
        title: "Configure Azure Key Vault Managed Identity Access Policies",
        tags: ["Security", "Azure AD"],
        subtasksDone: 1,
        subtasksTotal: 4,
        subtasksLabel: "1/4 subtasks",
        showProgressBar: false,
        dueLabel: "Oct 24",
        overdue: false,
        commentsCount: 7,
        attachmentsCount: 0,
        assigneeId: "SC",
        showInGantt: false,
        phaseId: "phase-1",
        ganttOrder: 99,
        startDate: "2025-10-20",
        endDate: "2025-10-24",
        ganttProgress: 25,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1035",
        status: "todo",
        priority: "Medium",
        title: "Refactor Helm charts for multi-tenant AKS cluster deployments",
        tags: ["DevOps", "Kubernetes"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 26",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: "MV",
        showInGantt: false,
        phaseId: "phase-2",
        ganttOrder: 99,
        startDate: "2025-10-22",
        endDate: "2025-10-26",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1041",
        status: "todo",
        priority: "Low",
        title: "Audit idle Azure App Service plans for enterprise cost optimization",
        tags: ["FinOps"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 28",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 1,
        assigneeId: "ER",
        showInGantt: false,
        phaseId: "phase-3",
        ganttOrder: 99,
        startDate: "2025-10-24",
        endDate: "2025-10-28",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1018",
        status: "in-progress",
        priority: "Critical",
        title: "Terraform Multi-Region DNS Failover Traffic Routing",
        tags: ["Infrastructure", "Terraform"],
        subtasksDone: 7,
        subtasksTotal: 10,
        subtasksLabel: "7/10 subtasks",
        showProgressBar: true,
        dueLabel: "Today",
        overdue: false,
        commentsCount: 12,
        attachmentsCount: 0,
        assigneeId: "SC",
        showInGantt: true,
        phaseId: "phase-1",
        ganttOrder: 3,
        startDate: "2025-10-19",
        endDate: "2025-10-27",
        ganttProgress: 65,
        ganttVisual: "progress",
        critical: true,
        dependsOn: "CLD-1004"
      },
      {
        id: "CLD-1022",
        status: "in-progress",
        priority: "High",
        title: "Automate SCIM Token Rotation in Azure AD CI/CD Pipeline",
        tags: ["Security", "CI/CD"],
        subtasksDone: 2,
        subtasksTotal: 3,
        subtasksLabel: "2/3 subtasks",
        showProgressBar: false,
        dueLabel: "Oct 25",
        overdue: false,
        commentsCount: 4,
        attachmentsCount: 0,
        assigneeId: "AR",
        showInGantt: true,
        phaseId: "phase-2",
        ganttOrder: 2,
        startDate: "2025-10-25",
        endDate: "2025-10-29",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1033",
        status: "in-progress",
        priority: "Medium",
        title: "Load Testing Redis Enterprise Cluster under 15k Req/sec Spike",
        tags: ["Performance", "Caching"],
        subtasksDone: 3,
        subtasksTotal: 5,
        subtasksLabel: "3/5 subtasks",
        showProgressBar: false,
        dueLabel: "Oct 27",
        overdue: false,
        commentsCount: 5,
        attachmentsCount: 0,
        assigneeId: "MV",
        showInGantt: true,
        phaseId: "phase-2",
        ganttOrder: 3,
        startDate: "2025-10-27",
        endDate: "2025-11-03",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: "CLD-1024",
        ganttBarText: "CLD-1033 (Planned)"
      },
      {
        id: "CLD-1012",
        status: "in-review",
        priority: "High",
        title: "Enterprise ExpressRoute Circuit Gateway Redundancy Validation",
        tags: ["Networking", "Compliance"],
        subtasksDone: 5,
        subtasksTotal: 5,
        subtasksLabel: "5/5 subtasks ready",
        showProgressBar: false,
        dueLabel: "Oct 22",
        overdue: false,
        commentsCount: 8,
        attachmentsCount: 3,
        assigneeId: "ER",
        showInGantt: true,
        phaseId: "phase-3",
        ganttOrder: 2,
        startDate: "2025-11-04",
        endDate: "2025-11-10",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1015",
        status: "in-review",
        priority: "Medium",
        title: "SOC2 Type II Log Retention Policy Config for Event Hubs",
        tags: ["Audit", "Security"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 23",
        overdue: false,
        commentsCount: 2,
        attachmentsCount: 0,
        assigneeId: "SC",
        showInGantt: false,
        phaseId: "phase-3",
        ganttOrder: 99,
        startDate: "2025-11-02",
        endDate: "2025-11-05",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1002",
        status: "done",
        priority: "Critical",
        title: "Provision Azure Core Landing Zone VNet Peering Architecture",
        tags: ["Networking"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 16",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: "AR",
        showInGantt: true,
        phaseId: "phase-1",
        ganttOrder: 1,
        startDate: "2025-10-14",
        endDate: "2025-10-18",
        ganttProgress: 100,
        ganttVisual: "done",
        critical: false,
        dependsOn: null,
        ganttTrailing: "CLD-1002 (4d)"
      },
      {
        id: "CLD-1004",
        status: "done",
        priority: "High",
        title: "Deploy Azure Bastion Hosts with Zero Public IP Ingress",
        tags: ["Security"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 17",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: "MV",
        showInGantt: true,
        phaseId: "phase-1",
        ganttOrder: 2,
        startDate: "2025-10-16",
        endDate: "2025-10-21",
        ganttProgress: 100,
        ganttVisual: "done",
        critical: false,
        dependsOn: "CLD-1002"
      },
      {
        id: "CLD-1007",
        status: "done",
        priority: "Medium",
        title: "Establish Grafana Prometheus Exporter Scrape Configurations",
        tags: ["Observability"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 18",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: "ER",
        showInGantt: true,
        phaseId: "phase-3",
        ganttOrder: 1,
        startDate: "2025-11-01",
        endDate: "2025-11-06",
        ganttProgress: 0,
        ganttVisual: "planned",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1009",
        status: "done",
        priority: "Low",
        title: "Clean up stale migration container images in Azure Container Registry",
        tags: ["Cleanup"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 19",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: "SC",
        showInGantt: false,
        phaseId: "phase-1",
        ganttOrder: 99,
        startDate: "2025-10-15",
        endDate: "2025-10-19",
        ganttProgress: 100,
        ganttVisual: "done",
        critical: false,
        dependsOn: null
      },
      {
        id: "CLD-1011",
        status: "done",
        priority: "Low",
        title: "Generate Sprint 23 retrospective documentation and audit report",
        tags: ["Documentation"],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 20",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: "AR",
        showInGantt: false,
        phaseId: "phase-3",
        ganttOrder: 99,
        startDate: "2025-10-18",
        endDate: "2025-10-20",
        ganttProgress: 100,
        ganttVisual: "done",
        critical: false,
        dependsOn: null
      }
    ];
  }

  function createDefaultGanttState() {
    return {
      scale: "week",
      windowOffsetDays: 0,
      assignee: "All",
      criticalPath: true,
      wbsCollapsed: false,
      fullscreen: false,
      collapsedPhases: {}
    };
  }

  function createDefaultState() {
    return {
      activePage: "projects",
      activeTab: "kanban",
      notificationsRead: false,
      filters: {
        search: "",
        priority: "All",
        assignee: "All",
        onlyMine: false
      },
      gantt: createDefaultGanttState(),
      tasks: createDefaultTasks()
    };
  }

  function loadState() {
    var fallback = createDefaultState();
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tasks)) return fallback;

      var defaultById = {};
      fallback.tasks.forEach(function (dt) {
        defaultById[dt.id] = dt;
      });

      parsed.tasks = parsed.tasks.map(function (t, idx) {
        var def = defaultById[t.id] || {};
        return Object.assign(
          {
            showInGantt: def.showInGantt !== undefined ? def.showInGantt : true,
            phaseId: def.phaseId || "phase-1",
            ganttOrder: def.ganttOrder !== undefined ? def.ganttOrder : 50 + idx,
            startDate: def.startDate || "2025-10-24",
            endDate: def.endDate || "2025-10-28",
            ganttProgress: def.ganttProgress !== undefined ? def.ganttProgress : t.status === "done" ? 100 : 0,
            ganttVisual: def.ganttVisual || (t.status === "done" ? "done" : t.status === "in-progress" ? "progress" : "planned"),
            critical: !!def.critical,
            dependsOn: def.dependsOn || null,
            ganttBarText: def.ganttBarText || "",
            ganttTrailing: def.ganttTrailing || ""
          },
          t
        );
      });

      if (!parsed.gantt) {
        parsed.gantt = createDefaultGanttState();
      } else {
        parsed.gantt = Object.assign(createDefaultGanttState(), parsed.gantt);
      }
      if (!parsed.filters) parsed.filters = fallback.filters;
      return parsed;
    } catch (_err) {
      return fallback;
    }
  }

  var state = loadState();
  var draggedTaskId = null;
  var quickAddColId = null;
  var toastTimer = null;
  var ganttGeometry = null;
  var ganttInteraction = null;
  var suppressNextGanttClick = false;

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    var toastEl = document.getElementById("tf-toast");
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2200);
  }

  function closeAllPopovers(exceptEl) {
    var popovers = document.querySelectorAll(".tf-popover, .tf-dropdown-menu");
    for (var i = 0; i < popovers.length; i++) {
      if (popovers[i] !== exceptEl) {
        popovers[i].hidden = true;
      }
    }
    var triggers = document.querySelectorAll("[aria-expanded='true']");
    for (var j = 0; j < triggers.length; j++) {
      triggers[j].setAttribute("aria-expanded", "false");
    }
  }

  function nextTaskId() {
    var maxNum = 1041;
    state.tasks.forEach(function (t) {
      var m = t.id.match(/CLD-(\d+)/);
      if (m) {
        var n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return "CLD-" + (maxNum + 1);
  }

  /* =========================================================
     Navigation & Tabs
     ========================================================= */
  function switchPage(pageName) {
    state.activePage = pageName;
    var navButtons = document.querySelectorAll(".tf-nav-item[data-nav-page]");
    for (var i = 0; i < navButtons.length; i++) {
      var btn = navButtons[i];
      var isActive = btn.getAttribute("data-nav-page") === pageName;
      btn.classList.toggle("is-active", isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    }

    var projectsPage = document.getElementById("page-projects");
    var teamPage = document.getElementById("page-team");
    if (projectsPage && teamPage) {
      projectsPage.hidden = pageName !== "projects";
      teamPage.hidden = pageName !== "team";
    }
    saveState();
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    var tabs = document.querySelectorAll(".tf-tab");
    for (var i = 0; i < tabs.length; i++) {
      var tab = tabs[i];
      var active = tab.getAttribute("data-tab") === tabName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    }

    var panels = {
      kanban: document.getElementById("panel-kanban"),
      gantt: document.getElementById("panel-gantt"),
      analytics: document.getElementById("panel-analytics")
    };
    Object.keys(panels).forEach(function (key) {
      if (panels[key]) panels[key].hidden = key !== tabName;
    });

    if (tabName === "gantt") {
      renderGantt();
    } else if (tabName === "kanban") {
      renderBoard();
    }
    saveState();
  }

  /* =========================================================
     Kanban Board Rendering & Logic
     ========================================================= */
  function hasActiveFilters() {
    var f = state.filters;
    return !!(f.search.trim() || f.priority !== "All" || f.assignee !== "All" || f.onlyMine);
  }

  function matchesFilter(task) {
    var f = state.filters;
    if (f.priority !== "All" && task.priority !== f.priority) return false;
    if (f.onlyMine && task.assigneeId !== "AR") return false;
    if (f.assignee !== "All" && task.assigneeId !== f.assignee) return false;

    var q = f.search.trim().toLowerCase();
    if (q) {
      var ownerName = (TEAM_MEMBERS[task.assigneeId] || "").toLowerCase();
      var hay = (
        task.id +
        " " +
        task.title +
        " " +
        task.tags.join(" ") +
        " " +
        task.assigneeId +
        " " +
        ownerName
      ).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }

  function renderFiltersUI() {
    var searchInput = document.getElementById("kb-search");
    if (searchInput && searchInput.value !== state.filters.search) {
      searchInput.value = state.filters.search;
    }

    var prioVal = document.getElementById("kb-priority-val");
    if (prioVal) prioVal.textContent = state.filters.priority;

    var assVal = document.getElementById("kb-assignee-val");
    if (assVal) {
      assVal.textContent =
        state.filters.assignee === "All"
          ? "All"
          : TEAM_MEMBERS[state.filters.assignee] || state.filters.assignee;
    }

    var onlyMineBtn = document.getElementById("kb-only-mine");
    if (onlyMineBtn) {
      onlyMineBtn.classList.toggle("is-active", !!state.filters.onlyMine);
      onlyMineBtn.setAttribute("aria-pressed", state.filters.onlyMine ? "true" : "false");
    }

    var clearBtn = document.getElementById("kb-clear-filters");
    if (clearBtn) {
      clearBtn.hidden = !hasActiveFilters();
    }

    var notifDot = document.getElementById("notif-dot");
    if (notifDot) {
      notifDot.hidden = !!state.notificationsRead;
    }
  }

  function renderCard(task) {
    var prioClass = "is-" + task.priority.toLowerCase();
    var avatarClass = "is-" + task.assigneeId.toLowerCase();
    var isDone = task.status === "done";

    var tagsHtml = task.tags.length
      ? '<div class="tf-card-tags">' +
        task.tags
          .map(function (tag) {
            return '<span class="tf-card-tag">' + escapeHtml(tag) + "</span>";
          })
          .join("") +
        "</div>"
      : "";

    var progressHtml = "";
    if (task.showProgressBar && task.subtasksTotal > 0) {
      var pct = Math.round((task.subtasksDone / task.subtasksTotal) * 100);
      progressHtml =
        '<div class="tf-card-progress" aria-hidden="true">' +
        '<div class="tf-card-progress-fill" style="width:' +
        pct +
        '%"></div>' +
        "</div>";
    }

    var subtasksHtml = "";
    if (task.subtasksTotal > 0) {
      var subText =
        task.subtasksLabel ||
        task.subtasksDone + "/" + task.subtasksTotal + (isDone || (task.status === "in-review" && task.subtasksDone === task.subtasksTotal) ? " subtasks ready" : " subtasks");
      subtasksHtml =
        '<div class="tf-card-subtasks">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline points="9 11 12 14 22 4"></polyline>' +
        '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>' +
        "</svg>" +
        '<span class="tabular-nums">' +
        escapeHtml(subText) +
        "</span>" +
        "</div>";
    }

    var dateHtml = "";
    if (isDone) {
      dateHtml =
        '<span class="tf-card-stat is-done-date">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>' +
        '<polyline points="22 4 12 14.01 9 11.01"></polyline>' +
        "</svg>" +
        "<span>" +
        escapeHtml(task.dueLabel || "Completed") +
        "</span>" +
        "</span>";
    } else if (task.dueLabel) {
      dateHtml =
        '<span class="tf-card-stat' +
        (task.overdue ? " is-overdue" : "") +
        '">' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>' +
        '<line x1="16" y1="2" x2="16" y2="6"></line>' +
        '<line x1="8" y1="2" x2="8" y2="6"></line>' +
        '<line x1="3" y1="10" x2="21" y2="10"></line>' +
        "</svg>" +
        "<span>" +
        escapeHtml(task.dueLabel) +
        "</span>" +
        "</span>";
    }

    var commentsHtml =
      task.commentsCount > 0
        ? '<span class="tf-card-stat tabular-nums">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>' +
          "</svg>" +
          "<span>" +
          task.commentsCount +
          "</span>" +
          "</span>"
        : "";

    var attachHtml =
      task.attachmentsCount > 0
        ? '<span class="tf-card-stat tabular-nums">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>' +
          "</svg>" +
          "<span>" +
          task.attachmentsCount +
          "</span>" +
          "</span>"
        : "";

    return (
      '<article class="tf-kb-card" draggable="true" data-task-id="' +
      escapeHtml(task.id) +
      '" tabindex="0" aria-label="' +
      escapeHtml(task.id + ": " + task.title) +
      '">' +
      '<div class="tf-card-top">' +
      '<span class="tf-card-id">' +
      escapeHtml(task.id) +
      "</span>" +
      '<span class="tf-prio-badge ' +
      prioClass +
      '">' +
      escapeHtml(task.priority) +
      "</span>" +
      "</div>" +
      '<h3 class="tf-card-title">' +
      escapeHtml(task.title) +
      "</h3>" +
      tagsHtml +
      progressHtml +
      subtasksHtml +
      '<div class="tf-card-footer">' +
      '<div class="tf-card-meta-left">' +
      dateHtml +
      commentsHtml +
      attachHtml +
      "</div>" +
      '<span class="tf-card-avatar ' +
      avatarClass +
      '" title="' +
      escapeHtml(TEAM_MEMBERS[task.assigneeId] || task.assigneeId) +
      '">' +
      escapeHtml(task.assigneeId) +
      "</span>" +
      "</div>" +
      "</article>"
    );
  }

  function renderBoard() {
    var boardEl = document.getElementById("kb-board");
    if (!boardEl) return;

    var totalVisible = 0;

    boardEl.innerHTML = COLUMNS.map(function (col) {
      var colTasks = state.tasks.filter(function (t) {
        return t.status === col.id && matchesFilter(t);
      });
      totalVisible += colTasks.length;

      var cardsHtml = colTasks.length
        ? colTasks.map(renderCard).join("")
        : '<div class="tf-kb-empty-col">No matching tasks</div>';

      var footerHtml =
        quickAddColId === col.id
          ? '<form class="tf-kb-quick-form" data-quick-form="' +
            col.id +
            '">' +
            '<input type="text" class="tf-input" name="title" placeholder="Task title..." required />' +
            '<div class="tf-kb-quick-row">' +
            '<select class="tf-select-sm" name="priority">' +
            '<option value="Critical">Critical</option>' +
            '<option value="High">High</option>' +
            '<option value="Medium" selected>Medium</option>' +
            '<option value="Low">Low</option>' +
            "</select>" +
            '<select class="tf-select-sm" name="assignee">' +
            '<option value="AR">AR</option>' +
            '<option value="SC">SC</option>' +
            '<option value="MV">MV</option>' +
            '<option value="ER">ER</option>' +
            "</select>" +
            "</div>" +
            '<div class="tf-kb-quick-row">' +
            '<button type="submit" class="tf-btn-primary tf-btn-sm">Add</button>' +
            '<button type="button" class="tf-btn-ghost tf-btn-sm" data-cancel-quick>Cancel</button>' +
            "</div>" +
            "</form>"
          : '<button type="button" class="tf-kb-add-card-btn" data-quick-add="' +
            col.id +
            '">+ Add card</button>';

      return (
        '<section class="tf-kb-col" data-col-id="' +
        col.id +
        '" aria-label="' +
        escapeHtml(col.title) +
        ' column">' +
        '<header class="tf-kb-col-head">' +
        '<div class="tf-kb-col-title-wrap">' +
        '<h2 class="tf-kb-col-title">' +
        escapeHtml(col.title) +
        "</h2>" +
        '<span class="tf-kb-count tabular-nums">' +
        colTasks.length +
        "</span>" +
        "</div>" +
        '<div class="tf-kb-col-actions">' +
        '<button type="button" class="tf-kb-col-icon-btn" data-col-add="' +
        col.id +
        '" title="Add task to ' +
        escapeHtml(col.title) +
        '" aria-label="Add task to ' +
        escapeHtml(col.title) +
        '">+</button>' +
        '<div class="tf-dropdown">' +
        '<button type="button" class="tf-kb-col-icon-btn" data-col-menu-btn="' +
        col.id +
        '" aria-label="Column options" aria-expanded="false">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<circle cx="5" cy="12" r="1.8"></circle>' +
        '<circle cx="12" cy="12" r="1.8"></circle>' +
        '<circle cx="19" cy="12" r="1.8"></circle>' +
        "</svg>" +
        "</button>" +
        '<div class="tf-dropdown-menu is-right" data-col-menu="' +
        col.id +
        '" hidden>' +
        '<button type="button" class="tf-dropdown-opt" data-sort-col="' +
        col.id +
        '" data-sort-by="priority">Sort by Priority</button>' +
        '<button type="button" class="tf-dropdown-opt" data-sort-col="' +
        col.id +
        '" data-sort-by="id">Sort by ID</button>' +
        '<button type="button" class="tf-dropdown-opt" data-quick-add="' +
        col.id +
        '">+ Quick Add Card</button>' +
        "</div>" +
        "</div>" +
        "</div>" +
        "</header>" +
        '<div class="tf-kb-cards" data-drop-col="' +
        col.id +
        '">' +
        cardsHtml +
        "</div>" +
        footerHtml +
        "</section>"
      );
    }).join("");

    var countLabel = document.getElementById("kb-visible-count");
    if (countLabel) {
      countLabel.textContent = hasActiveFilters()
        ? totalVisible + " of " + state.tasks.length + " tasks shown"
        : state.tasks.length + " total tasks";
    }

    if (quickAddColId) {
      var quickInput = boardEl.querySelector('[data-quick-form="' + quickAddColId + '"] input[name="title"]');
      if (quickInput) quickInput.focus();
    }
  }

  /* =========================================================
     Gantt Chart Engine (Image 3)
     ========================================================= */
  function getGanttWindowConfig() {
    var scale = state.gantt.scale || "week";
    var offset = state.gantt.windowOffsetDays || 0;
    var baseStart = "2025-10-14";
    var totalDays = 35;
    var minDayWidth = 26;

    if (scale === "day") {
      baseStart = "2025-10-17";
      totalDays = 16;
      minDayWidth = 56;
    } else if (scale === "month") {
      baseStart = "2025-10-06";
      totalDays = 56;
      minDayWidth = 17;
    } else if (scale === "quarter") {
      baseStart = "2025-10-01";
      totalDays = 92;
      minDayWidth = 10;
    }

    var startIso = addDaysIso(baseStart, offset);
    var endIso = addDaysIso(startIso, totalDays - 1);
    return {
      scale: scale,
      startIso: startIso,
      endIso: endIso,
      totalDays: totalDays,
      minDayWidth: minDayWidth
    };
  }

  function getTaskGanttAppearance(task) {
    if (task.status === "done") {
      return { cls: "is-done", progress: 100 };
    }
    if (task.ganttVisual === "progress" || task.status === "in-progress") {
      if (task.ganttVisual === "planned" && task.ganttProgress === 0) {
        return { cls: "is-planned", progress: 0 };
      }
      var pct = task.ganttProgress > 0 ? task.ganttProgress : task.subtasksTotal > 0 ? Math.round((task.subtasksDone / task.subtasksTotal) * 100) : 50;
      return { cls: "is-progress", progress: Math.min(99, Math.max(10, pct)) };
    }
    return { cls: "is-planned", progress: 0 };
  }

  function buildGanttRows() {
    var assigneeFilter = state.gantt.assignee || "All";
    var rows = [];

    PHASES.forEach(function (phase) {
      var phaseTasks = state.tasks
        .filter(function (t) {
          if (!t.showInGantt) return false;
          if (t.phaseId !== phase.id) return false;
          if (assigneeFilter !== "All" && t.assigneeId !== assigneeFilter) return false;
          return true;
        })
        .sort(function (a, b) {
          return (a.ganttOrder || 50) - (b.ganttOrder || 50);
        });

      var phaseMilestones = DEFAULT_MILESTONES.filter(function (ms) {
        if (ms.phaseId !== phase.id) return false;
        if (assigneeFilter !== "All" && ms.assigneeId !== assigneeFilter) return false;
        return true;
      });

      if (assigneeFilter !== "All" && phaseTasks.length === 0 && phaseMilestones.length === 0) {
        return;
      }

      // Compute phase span from child items
      var startDates = [];
      var endDates = [];
      var progressSum = 0;

      phaseTasks.forEach(function (t) {
        startDates.push(t.startDate);
        endDates.push(t.endDate);
        var app = getTaskGanttAppearance(t);
        progressSum += app.progress;
      });
      phaseMilestones.forEach(function (ms) {
        startDates.push(ms.date);
        endDates.push(ms.date);
      });

      startDates.sort();
      endDates.sort();

      var pStart = startDates[0] || "2025-10-14";
      var pEnd = endDates[endDates.length - 1] || pStart;
      var pDur = Math.max(1, diffDaysIso(pStart, pEnd) + 1);
      var avgProg = phaseTasks.length ? Math.round(progressSum / phaseTasks.length) : 0;

      rows.push({
        type: "phase",
        id: phase.id,
        title: phase.title,
        startDate: pStart,
        endDate: pEnd,
        durDays: pDur,
        progress: avgProg,
        collapsed: !!state.gantt.collapsedPhases[phase.id]
      });

      if (!state.gantt.collapsedPhases[phase.id]) {
        phaseTasks.forEach(function (t) {
          rows.push({
            type: "task",
            id: t.id,
            task: t
          });
        });
        phaseMilestones.forEach(function (ms) {
          rows.push({
            type: "milestone",
            id: ms.id,
            milestone: ms
          });
        });
      }
    });

    return rows;
  }

  function renderGanttToolbarUI() {
    var scaleBtns = document.querySelectorAll("[data-gantt-scale]");
    for (var i = 0; i < scaleBtns.length; i++) {
      var btn = scaleBtns[i];
      btn.classList.toggle("is-active", btn.getAttribute("data-gantt-scale") === state.gantt.scale);
    }

    var cfg = getGanttWindowConfig();
    var rangeLabel = document.getElementById("gantt-range-label");
    if (rangeLabel) {
      rangeLabel.textContent = formatRangeHeader(cfg.startIso, cfg.endIso);
    }

    var assVal = document.getElementById("gantt-assignee-val");
    if (assVal) {
      assVal.textContent =
        state.gantt.assignee === "All"
          ? "All"
          : TEAM_MEMBERS[state.gantt.assignee] || state.gantt.assignee;
    }

    var critBtn = document.getElementById("gantt-critical-btn");
    var critPill = document.getElementById("gantt-critical-pill");
    if (critBtn && critPill) {
      var active = !!state.gantt.criticalPath;
      critBtn.classList.toggle("is-active", active);
      critBtn.setAttribute("aria-pressed", active ? "true" : "false");
      critPill.textContent = active ? "Active" : "Off";
    }

    var wbsBtn = document.getElementById("gantt-toggle-wbs");
    if (wbsBtn) {
      wbsBtn.classList.toggle("is-active", !!state.gantt.wbsCollapsed);
      wbsBtn.setAttribute("aria-pressed", state.gantt.wbsCollapsed ? "true" : "false");
    }

    var fsBtn = document.getElementById("gantt-fullscreen-btn");
    var panel = document.getElementById("panel-gantt");
    if (fsBtn && panel) {
      fsBtn.classList.toggle("is-active", !!state.gantt.fullscreen);
      fsBtn.setAttribute("aria-pressed", state.gantt.fullscreen ? "true" : "false");
      panel.classList.toggle("is-fullscreen", !!state.gantt.fullscreen);
    }
  }

  function buildHeaderTiers(cfg, pxPerDay) {
    var months = [];
    var ticks = [];

    for (var i = 0; i < cfg.totalDays; i++) {
      var iso = addDaysIso(cfg.startIso, i);
      var d = parseIso(iso);
      var mKey = d.getUTCFullYear() + "-" + d.getUTCMonth();
      var lastMonth = months[months.length - 1];
      if (!lastMonth || lastMonth.key !== mKey) {
        months.push({
          key: mKey,
          label: FULL_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(),
          days: 1
        });
      } else {
        lastMonth.days += 1;
      }

      var dow = d.getUTCDay();
      ticks.push({
        iso: iso,
        dayNum: String(d.getUTCDate()).padStart(2, "0"),
        shortDay: SHORT_DAYS[dow],
        isWeekend: dow === 0 || dow === 6,
        isToday: iso === TODAY_ISO
      });
    }

    var monthsHtml = months
      .map(function (m, idx) {
        var w = m.days * pxPerDay;
        var extra =
          cfg.scale === "week" && idx === 0 && m.days >= 10
            ? '<span class="tf-gantt-month-meta">2 Weeks</span>'
            : "";
        return (
          '<div class="tf-gantt-month-cell" style="width:' +
          w +
          'px">' +
          "<span>" +
          escapeHtml(m.label) +
          "</span>" +
          extra +
          "</div>"
        );
      })
      .join("");

    var ticksHtml = "";
    if (cfg.scale === "month") {
      // Group into 7-day week columns
      for (var wStart = 0; wStart < ticks.length; wStart += 7) {
        var span = Math.min(7, ticks.length - wStart);
        var hasToday = ticks.slice(wStart, wStart + span).some(function (t) {
          return t.isToday;
        });
        ticksHtml +=
          '<div class="tf-gantt-tick-cell' +
          (hasToday ? " is-today" : "") +
          '" style="width:' +
          span * pxPerDay +
          'px">' +
          escapeHtml(formatShortDate(ticks[wStart].iso)) +
          "</div>";
      }
    } else if (cfg.scale === "quarter") {
      months.forEach(function (m) {
        ticksHtml +=
          '<div class="tf-gantt-tick-cell" style="width:' +
          m.days * pxPerDay +
          'px">' +
          escapeHtml(m.label.split(" ")[0]) +
          "</div>";
      });
    } else {
      ticksHtml = ticks
        .map(function (t) {
          var label = cfg.scale === "day" ? t.shortDay.slice(0, 2) + " " + t.dayNum : t.dayNum;
          var todayExtras = t.isToday
            ? '<span class="tf-gantt-today-badge">TODAY</span><span class="tf-gantt-today-dot"></span>'
            : "";
          return (
            '<div class="tf-gantt-tick-cell' +
            (t.isWeekend ? " is-weekend" : "") +
            (t.isToday ? " is-today" : "") +
            '" style="width:' +
            pxPerDay +
            'px">' +
            todayExtras +
            "<span>" +
            label +
            "</span>" +
            "</div>"
          );
        })
        .join("");
    }

    var bgColsHtml = ticks
      .map(function (t) {
        return (
          '<div class="tf-gantt-grid-col' +
          (t.isWeekend && (cfg.scale === "week" || cfg.scale === "day") ? " is-weekend" : "") +
          '" style="width:' +
          pxPerDay +
          'px"></div>'
        );
      })
      .join("");

    return {
      monthsHtml: monthsHtml,
      ticksHtml: ticksHtml,
      bgColsHtml: bgColsHtml
    };
  }

  function renderGantt() {
    var splitEl = document.getElementById("gantt-split");
    if (!splitEl) return;

    renderGanttToolbarUI();

    var cfg = getGanttWindowConfig();
    var wbsWidth = state.gantt.wbsCollapsed ? 0 : (window.innerWidth <= 900 ? 260 : 368);
    var availWidth = Math.max(540, (splitEl.clientWidth || 1040) - wbsWidth - 2);
    var pxPerDay = Math.max(cfg.minDayWidth, availWidth / cfg.totalDays);
    var totalWidth = cfg.totalDays * pxPerDay;

    var rows = buildGanttRows();
    var rowHeight = 44;
    var headerTiers = buildHeaderTiers(cfg, pxPerDay);

    var todayOffset = diffDaysIso(cfg.startIso, TODAY_ISO);
    var todayVisible = todayOffset >= 0 && todayOffset < cfg.totalDays;
    var todayLeftPx = (todayOffset + 0.5) * pxPerDay;

    // Build Left WBS Rows
    var wbsRowsHtml = rows
      .map(function (row) {
        if (row.type === "phase") {
          return (
            '<div class="tf-wbs-row is-phase' +
            (row.collapsed ? " is-collapsed-phase" : "") +
            '" data-phase-toggle="' +
            escapeHtml(row.id) +
            '">' +
            '<div class="tf-wbs-main">' +
            '<span class="tf-wbs-chevron" aria-hidden="true">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            "</span>" +
            '<span class="tf-wbs-folder-icon" aria-hidden="true">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>' +
            "</span>" +
            '<span class="tf-wbs-phase-name" title="' +
            escapeHtml(row.title) +
            '">' +
            escapeHtml(row.title) +
            "</span>" +
            "</div>" +
            '<div class="tf-wbs-date tabular-nums">' +
            escapeHtml(formatShortDate(row.startDate)) +
            "</div>" +
            '<div class="tf-wbs-date tabular-nums">' +
            escapeHtml(formatShortDate(row.endDate)) +
            "</div>" +
            '<div class="tf-wbs-dur tabular-nums">' +
            row.durDays +
            "d</div>" +
            "</div>"
          );
        }

        if (row.type === "milestone") {
          var ms = row.milestone;
          var msIcon =
            ms.iconType === "badge"
              ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="9 12 11 14 15 10"></polyline></svg>'
              : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l4 6-10 13L2 9z"></path><path d="M11 3 8 9l4 13 4-13-3-6"></path><path d="M2 9h20"></path></svg>';
          return (
            '<div class="tf-wbs-row is-milestone">' +
            '<div class="tf-wbs-main">' +
            '<span class="tf-wbs-ms-icon" aria-hidden="true">' +
            msIcon +
            "</span>" +
            '<span class="tf-wbs-ms-title" title="' +
            escapeHtml(ms.title) +
            '">' +
            escapeHtml(ms.title) +
            "</span>" +
            "</div>" +
            '<div class="tf-wbs-date tabular-nums">' +
            escapeHtml(formatShortDate(ms.date)) +
            "</div>" +
            '<div class="tf-wbs-date tabular-nums">' +
            escapeHtml(formatShortDate(ms.date)) +
            "</div>" +
            '<div class="tf-wbs-dur is-blue">MS</div>' +
            "</div>"
          );
        }

        var t = row.task;
        var dur = Math.max(1, diffDaysIso(t.startDate, t.endDate));
        var isCrit = !!(t.critical && state.gantt.criticalPath);
        return (
          '<div class="tf-wbs-row is-task' +
          (isCrit ? " is-critical-row" : "") +
          '" data-gantt-task-id="' +
          escapeHtml(t.id) +
          '">' +
          '<div class="tf-wbs-main">' +
          '<span class="tf-wbs-id-chip">' +
          escapeHtml(t.id) +
          "</span>" +
          '<span class="tf-wbs-task-title" title="' +
          escapeHtml(t.title) +
          '">' +
          escapeHtml(t.title) +
          "</span>" +
          "</div>" +
          '<div class="tf-wbs-date tabular-nums">' +
          escapeHtml(formatShortDate(t.startDate)) +
          "</div>" +
          '<div class="tf-wbs-date tabular-nums">' +
          escapeHtml(formatShortDate(t.endDate)) +
          "</div>" +
          '<div class="tf-wbs-dur tabular-nums' +
          (isCrit ? " is-blue" : "") +
          '">' +
          dur +
          "d</div>" +
          "</div>"
        );
      })
      .join("");

    // Track bar positions for SVG dependency connectors
    var itemCoords = {};
    var tlRowsHtml = rows
      .map(function (row, rowIndex) {
        var rowY = rowIndex * rowHeight + rowHeight / 2;

        if (row.type === "phase") {
          var pLeft = diffDaysIso(cfg.startIso, row.startDate) * pxPerDay;
          var pWidth = Math.max(pxPerDay, row.durDays * pxPerDay);
          return (
            '<div class="tf-gantt-tl-row is-phase">' +
            '<div class="tf-gantt-phase-bar" style="left:' +
            pLeft +
            "px;width:" +
            pWidth +
            'px">' +
            '<div class="tf-gantt-phase-fill" style="width:' +
            Math.max(10, row.progress) +
            '%"></div>' +
            "</div>" +
            "</div>"
          );
        }

        if (row.type === "milestone") {
          var ms = row.milestone;
          var msX = (diffDaysIso(cfg.startIso, ms.date) + 0.5) * pxPerDay;
          itemCoords[ms.id] = {
            left: msX - 9,
            right: msX + 9,
            y: rowY,
            critical: !!(ms.critical && state.gantt.criticalPath),
            dependsOn: ms.dependsOn
          };

          var msLabelHtml = ms.shortLabel
            ? '<span class="tf-gantt-ms-label">' + escapeHtml(ms.shortLabel) + "</span>"
            : "";

          return (
            '<div class="tf-gantt-tl-row">' +
            '<div class="tf-gantt-milestone" data-gantt-ms-id="' +
            escapeHtml(ms.id) +
            '" style="left:' +
            msX +
            'px">' +
            '<span class="tf-gantt-diamond"><span class="tf-gantt-diamond-inner"></span></span>' +
            msLabelHtml +
            "</div>" +
            "</div>"
          );
        }

        var t = row.task;
        var dur = Math.max(1, diffDaysIso(t.startDate, t.endDate));
        var leftPx = diffDaysIso(cfg.startIso, t.startDate) * pxPerDay;
        var widthPx = Math.max(pxPerDay, dur * pxPerDay);
        var app = getTaskGanttAppearance(t);
        var isCrit = !!(t.critical && state.gantt.criticalPath);

        itemCoords[t.id] = {
          left: leftPx,
          right: leftPx + widthPx,
          y: rowY,
          critical: isCrit,
          dependsOn: t.dependsOn
        };

        var innerLabel = "";
        if (app.cls === "is-done") {
          if (t.id === "CLD-1002") {
            innerLabel = "100% Done";
          } else {
            innerLabel =
              '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="9 12 11.5 14.5 15.5 9.5"></polyline></svg><span>' +
              escapeHtml(t.id) +
              "</span>";
          }
        } else if (app.cls === "is-progress") {
          innerLabel =
            '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span>' +
            escapeHtml(t.id) +
            " (" +
            app.progress +
            "%)</span>";
        } else {
          innerLabel = "<span>" + escapeHtml(t.ganttBarText || t.id) + "</span>";
        }

        var trailingHtml =
          t.ganttTrailing && t.status === "done"
            ? '<span class="tf-gantt-bar-trailing" style="left:' +
              (leftPx + widthPx + 6) +
              'px">' +
              escapeHtml(t.ganttTrailing) +
              "</span>"
            : "";

        var progBgHtml =
          app.cls === "is-progress"
            ? '<span class="tf-gantt-bar-prog-bg" style="width:' + app.progress + '%"></span>'
            : "";

        var avatarHtml =
          widthPx >= 64
            ? '<span class="tf-gantt-bar-avatar">' + escapeHtml(t.assigneeId) + "</span>"
            : "";

        return (
          '<div class="tf-gantt-tl-row' +
          (isCrit ? " is-critical-row" : "") +
          '">' +
          '<div class="tf-gantt-bar ' +
          app.cls +
          (isCrit ? " is-critical-active" : "") +
          '" data-gantt-bar-id="' +
          escapeHtml(t.id) +
          '" style="left:' +
          leftPx +
          "px;width:" +
          widthPx +
          'px">' +
          progBgHtml +
          '<span class="tf-gantt-bar-content">' +
          innerLabel +
          "</span>" +
          avatarHtml +
          '<span class="tf-gantt-resize-handle" data-gantt-resize="' +
          escapeHtml(t.id) +
          '" title="Drag right edge to resize duration"></span>' +
          "</div>" +
          trailingHtml +
          "</div>"
        );
      })
      .join("");

    // Dependency SVG paths
    var totalBodyHeight = Math.max(rowHeight, rows.length * rowHeight);
    var svgPaths = [];
    Object.keys(itemCoords).forEach(function (targetId) {
      var dst = itemCoords[targetId];
      if (!dst.dependsOn || !itemCoords[dst.dependsOn]) return;
      var src = itemCoords[dst.dependsOn];
      var isCritPath = !!(state.gantt.criticalPath && (dst.critical || src.critical));

      var startX = src.right;
      var startY = src.y;
      var endX = dst.left;
      var endY = dst.y;
      var midX = startX + 12;
      var dStr;

      if (endX >= startX + 14) {
        dStr =
          "M " +
          startX +
          " " +
          startY +
          " L " +
          midX +
          " " +
          startY +
          " L " +
          midX +
          " " +
          endY +
          " L " +
          endX +
          " " +
          endY;
      } else {
        var dropY = startY + (endY > startY ? 20 : -20);
        var backX = Math.max(4, endX - 12);
        dStr =
          "M " +
          startX +
          " " +
          startY +
          " L " +
          (startX + 10) +
          " " +
          startY +
          " L " +
          (startX + 10) +
          " " +
          dropY +
          " L " +
          backX +
          " " +
          dropY +
          " L " +
          backX +
          " " +
          endY +
          " L " +
          endX +
          " " +
          endY;
      }

      svgPaths.push(
        '<path d="' +
          dStr +
          '" fill="none" stroke="' +
          (isCritPath ? "#0066cc" : "#64748b") +
          '" stroke-width="' +
          (isCritPath ? "1.8" : "1.2") +
          '"' +
          (isCritPath ? "" : ' stroke-dasharray="4 3"') +
          ' marker-end="url(#' +
          (isCritPath ? "tf-arrow-crit" : "tf-arrow-std") +
          ')" />'
      );
    });

    var svgHtml =
      '<svg class="tf-gantt-svg" width="' +
      totalWidth +
      '" height="' +
      totalBodyHeight +
      '" viewBox="0 0 ' +
      totalWidth +
      " " +
      totalBodyHeight +
      '">' +
      "<defs>" +
      '<marker id="tf-arrow-crit" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">' +
      '<path d="M0,0 L6,3 L0,6 Z" fill="#0066cc"></path>' +
      "</marker>" +
      '<marker id="tf-arrow-std" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">' +
      '<path d="M0,0 L6,3 L0,6 Z" fill="#64748b"></path>' +
      "</marker>" +
      "</defs>" +
      svgPaths.join("") +
      "</svg>";

    var todayLineHtml = todayVisible
      ? '<div class="tf-gantt-today-line" style="left:' + todayLeftPx + 'px"></div>'
      : "";

    var emptyMsgHtml =
      rows.length === 0
        ? '<div style="padding:32px;text-align:center;color:var(--tf-text-muted);font-size:13px;">No scheduled tasks match this assignee filter.</div>'
        : "";

    splitEl.innerHTML =
      '<aside class="tf-gantt-wbs' +
      (state.gantt.wbsCollapsed ? " is-collapsed" : "") +
      '">' +
      '<div class="tf-gantt-wbs-head">' +
      '<div class="tf-wbs-head-title">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="3" width="6" height="6" rx="1"></rect>' +
      '<rect x="15" y="15" width="6" height="6" rx="1"></rect>' +
      '<path d="M6 9v6a3 3 0 0 0 3 3h6"></path>' +
      "</svg>" +
      "<span>TASK BREAKDOWN / WBS</span>" +
      "</div>" +
      '<div class="tf-wbs-head-cell">START</div>' +
      '<div class="tf-wbs-head-cell">DUE</div>' +
      '<div class="tf-wbs-head-cell">DUR</div>' +
      "</div>" +
      '<div class="tf-gantt-wbs-body">' +
      wbsRowsHtml +
      "</div>" +
      "</aside>" +
      '<div class="tf-gantt-timeline-scroll" id="gantt-timeline-scroll">' +
      '<div class="tf-gantt-timeline-inner" style="width:' +
      totalWidth +
      'px">' +
      '<div class="tf-gantt-tl-head">' +
      '<div class="tf-gantt-tl-months">' +
      headerTiers.monthsHtml +
      "</div>" +
      '<div class="tf-gantt-tl-ticks">' +
      headerTiers.ticksHtml +
      "</div>" +
      "</div>" +
      '<div class="tf-gantt-tl-body" style="min-height:' +
      totalBodyHeight +
      'px">' +
      '<div class="tf-gantt-grid-bg">' +
      headerTiers.bgColsHtml +
      "</div>" +
      todayLineHtml +
      svgHtml +
      '<div class="tf-gantt-rows">' +
      tlRowsHtml +
      emptyMsgHtml +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>";

    ganttGeometry = {
      cfg: cfg,
      pxPerDay: pxPerDay,
      todayLeftPx: todayVisible ? todayLeftPx : null
    };
  }

  function scrollGanttToToday() {
    var scrollEl = document.getElementById("gantt-timeline-scroll");
    if (!scrollEl || !ganttGeometry || ganttGeometry.todayLeftPx === null) return;
    var target = Math.max(0, ganttGeometry.todayLeftPx - scrollEl.clientWidth * 0.45);
    scrollEl.scrollTo({ left: target, behavior: "smooth" });
  }

  function showGanttTooltip(html, clientX, clientY) {
    var tt = document.getElementById("gantt-tooltip");
    if (!tt) return;
    tt.innerHTML = html;
    tt.hidden = false;
    var x = Math.min(window.innerWidth - 295, clientX + 14);
    var y = Math.min(window.innerHeight - 110, clientY + 14);
    tt.style.left = Math.max(8, x) + "px";
    tt.style.top = Math.max(8, y) + "px";
  }

  function hideGanttTooltip() {
    var tt = document.getElementById("gantt-tooltip");
    if (tt) tt.hidden = true;
  }

  function renderAll() {
    switchPage(state.activePage);
    switchTab(state.activeTab);
    renderFiltersUI();
    renderBoard();
    if (state.activeTab === "gantt") {
      renderGantt();
    }
  }

  /* =========================================================
     Shared Add / Edit Task Modal
     ========================================================= */
  function openModal(opts) {
    var backdrop = document.getElementById("kb-modal-backdrop");
    var titleEl = document.getElementById("kb-modal-title");
    var idInput = document.getElementById("kb-form-task-id");
    var nameInput = document.getElementById("kb-form-title");
    var statusSelect = document.getElementById("kb-form-status");
    var prioSelect = document.getElementById("kb-form-priority");
    var assSelect = document.getElementById("kb-form-assignee");
    var phaseSelect = document.getElementById("kb-form-phase");
    var startInput = document.getElementById("kb-form-start");
    var endInput = document.getElementById("kb-form-end");
    var dueInput = document.getElementById("kb-form-due");
    var tagsInput = document.getElementById("kb-form-tags");
    var subDoneInput = document.getElementById("kb-form-subdone");
    var subTotalInput = document.getElementById("kb-form-subtotal");
    var critInput = document.getElementById("kb-form-critical");
    var deleteBtn = document.getElementById("kb-form-delete");
    var submitBtn = document.getElementById("kb-form-submit");

    if (!backdrop) return;

    if (opts && opts.task) {
      var t = opts.task;
      titleEl.textContent = "Edit Task (" + t.id + ")";
      idInput.value = t.id;
      nameInput.value = t.title;
      statusSelect.value = t.status;
      prioSelect.value = t.priority;
      assSelect.value = t.assigneeId;
      phaseSelect.value = t.phaseId || "phase-1";
      startInput.value = t.startDate || "2025-10-24";
      endInput.value = t.endDate || "2025-10-28";
      dueInput.value = t.dueLabel || "";
      tagsInput.value = t.tags.join(", ");
      subDoneInput.value = String(t.subtasksDone || 0);
      subTotalInput.value = String(t.subtasksTotal || 0);
      critInput.checked = !!t.critical;
      deleteBtn.hidden = false;
      submitBtn.textContent = "Save Changes";
    } else {
      titleEl.textContent = "Add Task";
      idInput.value = "";
      nameInput.value = "";
      statusSelect.value = (opts && opts.status) || "todo";
      prioSelect.value = "Medium";
      assSelect.value = "AR";
      phaseSelect.value = "phase-2";
      startInput.value = "2025-10-25";
      endInput.value = "2025-10-29";
      dueInput.value = "Oct 29";
      tagsInput.value = "";
      subDoneInput.value = "0";
      subTotalInput.value = "0";
      critInput.checked = false;
      deleteBtn.hidden = true;
      submitBtn.textContent = "Create Task";
    }

    backdrop.hidden = false;
    nameInput.focus();
  }

  function closeModal() {
    var backdrop = document.getElementById("kb-modal-backdrop");
    if (backdrop) backdrop.hidden = true;
  }

  /* =========================================================
     Event Bindings
     ========================================================= */
  function bindShell() {
    document.addEventListener("click", function (e) {
      var navBtn = e.target.closest("[data-nav-page]");
      if (navBtn) {
        if (navBtn.tagName === "A") e.preventDefault();
        switchPage(navBtn.getAttribute("data-nav-page"));
        return;
      }

      var tabBtn = e.target.closest("[data-tab]");
      if (tabBtn) {
        switchTab(tabBtn.getAttribute("data-tab"));
      }
    });

    var notifBtn = document.getElementById("btn-notifications");
    var notifPop = document.getElementById("popover-notifications");
    if (notifBtn && notifPop) {
      notifBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = notifPop.hidden;
        closeAllPopovers(willOpen ? notifPop : null);
        notifPop.hidden = !willOpen;
        notifBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
    }

    var markReadBtn = document.getElementById("btn-mark-read");
    if (markReadBtn) {
      markReadBtn.addEventListener("click", function () {
        state.notificationsRead = true;
        renderFiltersUI();
        saveState();
        closeAllPopovers();
        showToast("All notifications marked as read");
      });
    }

    var userBtn = document.getElementById("btn-user-menu");
    var userPop = document.getElementById("popover-user");
    if (userBtn && userPop) {
      userBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = userPop.hidden;
        closeAllPopovers(willOpen ? userPop : null);
        userPop.hidden = !willOpen;
        userBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
    }

    var resetBtn = document.getElementById("btn-reset-board");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        var keepTab = state.activeTab;
        state = createDefaultState();
        state.activeTab = keepTab;
        quickAddColId = null;
        saveState();
        renderAll();
        closeAllPopovers();
        showToast("Reset workspace to default demo data");
      });
    }
  }

  function bindFiltersAndActions() {
    var searchInput = document.getElementById("kb-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.filters.search = searchInput.value;
        renderFiltersUI();
        renderBoard();
        saveState();
      });
    }

    var prioDrop = document.getElementById("kb-filter-priority");
    if (prioDrop) {
      var pTrigger = prioDrop.querySelector(".tf-filter-btn");
      var pMenu = prioDrop.querySelector(".tf-dropdown-menu");
      pTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = pMenu.hidden;
        closeAllPopovers(willOpen ? pMenu : null);
        pMenu.hidden = !willOpen;
        pTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      pMenu.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-filter-priority]");
        if (!opt) return;
        state.filters.priority = opt.getAttribute("data-filter-priority");
        closeAllPopovers();
        renderFiltersUI();
        renderBoard();
        saveState();
      });
    }

    var assDrop = document.getElementById("kb-filter-assignee");
    if (assDrop) {
      var aTrigger = assDrop.querySelector(".tf-filter-btn");
      var aMenu = assDrop.querySelector(".tf-dropdown-menu");
      aTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = aMenu.hidden;
        closeAllPopovers(willOpen ? aMenu : null);
        aMenu.hidden = !willOpen;
        aTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      aMenu.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-filter-assignee]");
        if (!opt) return;
        state.filters.assignee = opt.getAttribute("data-filter-assignee");
        if (state.filters.assignee !== "All") {
          state.filters.onlyMine = false;
        }
        closeAllPopovers();
        renderFiltersUI();
        renderBoard();
        saveState();
      });
    }

    var onlyMineBtn = document.getElementById("kb-only-mine");
    if (onlyMineBtn) {
      onlyMineBtn.addEventListener("click", function () {
        state.filters.onlyMine = !state.filters.onlyMine;
        if (state.filters.onlyMine) {
          state.filters.assignee = "All";
        }
        renderFiltersUI();
        renderBoard();
        saveState();
      });
    }

    var clearBtn = document.getElementById("kb-clear-filters");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        state.filters = { search: "", priority: "All", assignee: "All", onlyMine: false };
        renderFiltersUI();
        renderBoard();
        saveState();
      });
    }

    var addTaskBtn = document.getElementById("kb-add-task-btn");
    if (addTaskBtn) {
      addTaskBtn.addEventListener("click", function () {
        openModal({ status: "todo" });
      });
    }
  }

  function bindBoardInteractions() {
    var boardEl = document.getElementById("kb-board");
    if (!boardEl) return;

    boardEl.addEventListener("click", function (e) {
      var quickAddBtn = e.target.closest("[data-quick-add]");
      if (quickAddBtn) {
        quickAddColId = quickAddBtn.getAttribute("data-quick-add");
        closeAllPopovers();
        renderBoard();
        return;
      }

      var cancelQuick = e.target.closest("[data-cancel-quick]");
      if (cancelQuick) {
        quickAddColId = null;
        renderBoard();
        return;
      }

      var colAddBtn = e.target.closest("[data-col-add]");
      if (colAddBtn) {
        openModal({ status: colAddBtn.getAttribute("data-col-add") });
        return;
      }

      var colMenuBtn = e.target.closest("[data-col-menu-btn]");
      if (colMenuBtn) {
        e.stopPropagation();
        var colId = colMenuBtn.getAttribute("data-col-menu-btn");
        var menu = boardEl.querySelector('[data-col-menu="' + colId + '"]');
        if (menu) {
          var willOpen = menu.hidden;
          closeAllPopovers(willOpen ? menu : null);
          menu.hidden = !willOpen;
          colMenuBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        }
        return;
      }

      var sortOpt = e.target.closest("[data-sort-col]");
      if (sortOpt) {
        var sCol = sortOpt.getAttribute("data-sort-col");
        var sBy = sortOpt.getAttribute("data-sort-by");
        var colTasks = state.tasks.filter(function (t) {
          return t.status === sCol;
        });
        var otherTasks = state.tasks.filter(function (t) {
          return t.status !== sCol;
        });
        colTasks.sort(function (a, b) {
          if (sBy === "priority") {
            return (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9);
          }
          return a.id.localeCompare(b.id);
        });
        state.tasks = otherTasks.concat(colTasks);
        closeAllPopovers();
        saveState();
        renderBoard();
        showToast("Sorted column by " + sBy);
        return;
      }

      var card = e.target.closest(".tf-kb-card");
      if (card) {
        var taskId = card.getAttribute("data-task-id");
        var task = state.tasks.find(function (t) {
          return t.id === taskId;
        });
        if (task) openModal({ task: task });
      }
    });

    boardEl.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-quick-form]");
      if (!form) return;
      e.preventDefault();
      var colId = form.getAttribute("data-quick-form");
      var title = form.querySelector('input[name="title"]').value.trim();
      if (!title) return;

      var priority = form.querySelector('select[name="priority"]').value;
      var assignee = form.querySelector('select[name="assignee"]').value;

      state.tasks.unshift({
        id: nextTaskId(),
        status: colId,
        priority: priority,
        title: title,
        tags: [],
        subtasksDone: 0,
        subtasksTotal: 0,
        subtasksLabel: "",
        showProgressBar: false,
        dueLabel: "Oct 30",
        overdue: false,
        commentsCount: 0,
        attachmentsCount: 0,
        assigneeId: assignee,
        showInGantt: true,
        phaseId: "phase-2",
        ganttOrder: 50,
        startDate: "2025-10-26",
        endDate: "2025-10-30",
        ganttProgress: colId === "done" ? 100 : 0,
        ganttVisual: colId === "done" ? "done" : colId === "in-progress" ? "progress" : "planned",
        critical: false,
        dependsOn: null
      });

      quickAddColId = null;
      saveState();
      renderBoard();
      showToast("Task added");
    });

    /* HTML5 Drag & Drop */
    boardEl.addEventListener("dragstart", function (e) {
      var card = e.target.closest(".tf-kb-card");
      if (!card) return;
      draggedTaskId = card.getAttribute("data-task-id");
      card.classList.add("is-dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedTaskId);
      }
    });

    boardEl.addEventListener("dragend", function (e) {
      var card = e.target.closest(".tf-kb-card");
      if (card) card.classList.remove("is-dragging");
      draggedTaskId = null;
      var cols = boardEl.querySelectorAll(".tf-kb-col.is-drag-over");
      for (var i = 0; i < cols.length; i++) {
        cols[i].classList.remove("is-drag-over");
      }
    });

    boardEl.addEventListener("dragover", function (e) {
      var col = e.target.closest(".tf-kb-col");
      if (!col || !draggedTaskId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      col.classList.add("is-drag-over");
    });

    boardEl.addEventListener("dragleave", function (e) {
      var col = e.target.closest(".tf-kb-col");
      if (!col) return;
      if (!col.contains(e.relatedTarget)) {
        col.classList.remove("is-drag-over");
      }
    });

    boardEl.addEventListener("drop", function (e) {
      var col = e.target.closest(".tf-kb-col");
      if (!col) return;
      e.preventDefault();
      col.classList.remove("is-drag-over");

      var taskId = draggedTaskId || (e.dataTransfer && e.dataTransfer.getData("text/plain"));
      if (!taskId) return;

      var targetStatus = col.getAttribute("data-col-id");
      var idx = state.tasks.findIndex(function (t) {
        return t.id === taskId;
      });
      if (idx === -1) return;

      var task = state.tasks[idx];
      task.status = targetStatus;
      if (targetStatus === "done") {
        task.overdue = false;
        task.ganttProgress = 100;
        task.ganttVisual = "done";
      } else if (targetStatus === "in-progress" && task.ganttVisual === "done") {
        task.ganttProgress = 50;
        task.ganttVisual = "progress";
      }

      var targetCard = e.target.closest(".tf-kb-card");
      if (targetCard && targetCard.getAttribute("data-task-id") !== taskId) {
        state.tasks.splice(idx, 1);
        var targetIdx = state.tasks.findIndex(function (t) {
          return t.id === targetCard.getAttribute("data-task-id");
        });
        state.tasks.splice(targetIdx >= 0 ? targetIdx : state.tasks.length, 0, task);
      }

      saveState();
      renderBoard();
    });
  }

  function bindGanttInteractions() {
    var panel = document.getElementById("panel-gantt");
    if (!panel) return;

    // Scale switcher
    panel.addEventListener("click", function (e) {
      var scaleBtn = e.target.closest("[data-gantt-scale]");
      if (scaleBtn) {
        state.gantt.scale = scaleBtn.getAttribute("data-gantt-scale");
        state.gantt.windowOffsetDays = 0;
        saveState();
        renderGantt();
        return;
      }

      var phaseRow = e.target.closest("[data-phase-toggle]");
      if (phaseRow) {
        var pid = phaseRow.getAttribute("data-phase-toggle");
        state.gantt.collapsedPhases[pid] = !state.gantt.collapsedPhases[pid];
        saveState();
        renderGantt();
        return;
      }

      var wbsTask = e.target.closest("[data-gantt-task-id]");
      if (wbsTask) {
        var tid = wbsTask.getAttribute("data-gantt-task-id");
        var taskObj = state.tasks.find(function (t) {
          return t.id === tid;
        });
        if (taskObj) openModal({ task: taskObj });
        return;
      }

      var barEl = e.target.closest("[data-gantt-bar-id]");
      if (barEl) {
        if (suppressNextGanttClick) {
          suppressNextGanttClick = false;
          return;
        }
        var bid = barEl.getAttribute("data-gantt-bar-id");
        var barTask = state.tasks.find(function (t) {
          return t.id === bid;
        });
        if (barTask) openModal({ task: barTask });
      }
    });

    // Today button
    var todayBtn = document.getElementById("gantt-today-btn");
    if (todayBtn) {
      todayBtn.addEventListener("click", function () {
        state.gantt.windowOffsetDays = 0;
        saveState();
        renderGantt();
        scrollGanttToToday();
      });
    }

    // Range prev / next
    var prevBtn = document.getElementById("gantt-prev-range");
    var nextBtn = document.getElementById("gantt-next-range");
    function shiftRange(dir) {
      var step = state.gantt.scale === "quarter" ? 30 : state.gantt.scale === "month" ? 14 : 7;
      state.gantt.windowOffsetDays = (state.gantt.windowOffsetDays || 0) + dir * step;
      saveState();
      renderGantt();
    }
    if (prevBtn) prevBtn.addEventListener("click", function () { shiftRange(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { shiftRange(1); });

    // Gantt Assignee Dropdown
    var gAssDrop = document.getElementById("gantt-filter-assignee");
    if (gAssDrop) {
      var gTrigger = gAssDrop.querySelector(".tf-filter-btn");
      var gMenu = gAssDrop.querySelector(".tf-dropdown-menu");
      gTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = gMenu.hidden;
        closeAllPopovers(willOpen ? gMenu : null);
        gMenu.hidden = !willOpen;
        gTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      gMenu.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-gantt-assignee]");
        if (!opt) return;
        state.gantt.assignee = opt.getAttribute("data-gantt-assignee");
        closeAllPopovers();
        saveState();
        renderGantt();
      });
    }

    // Critical Path Toggle
    var critBtn = document.getElementById("gantt-critical-btn");
    if (critBtn) {
      critBtn.addEventListener("click", function () {
        state.gantt.criticalPath = !state.gantt.criticalPath;
        saveState();
        renderGantt();
      });
    }

    // Toggle WBS Panel
    var wbsBtn = document.getElementById("gantt-toggle-wbs");
    if (wbsBtn) {
      wbsBtn.addEventListener("click", function () {
        state.gantt.wbsCollapsed = !state.gantt.wbsCollapsed;
        saveState();
        renderGantt();
      });
    }

    // Fullscreen Toggle
    var fsBtn = document.getElementById("gantt-fullscreen-btn");
    if (fsBtn) {
      fsBtn.addEventListener("click", function () {
        state.gantt.fullscreen = !state.gantt.fullscreen;
        saveState();
        renderGantt();
      });
    }

    // Add Task from Gantt
    var gAddBtn = document.getElementById("gantt-add-task-btn");
    if (gAddBtn) {
      gAddBtn.addEventListener("click", function () {
        openModal({ status: "todo" });
      });
    }

    // Hover Tooltip
    var splitEl = document.getElementById("gantt-split");
    if (splitEl) {
      splitEl.addEventListener("mousemove", function (e) {
        if (ganttInteraction) {
          hideGanttTooltip();
          return;
        }
        var bar = e.target.closest("[data-gantt-bar-id]");
        if (bar) {
          var id = bar.getAttribute("data-gantt-bar-id");
          var t = state.tasks.find(function (item) { return item.id === id; });
          if (t) {
            var dur = Math.max(1, diffDaysIso(t.startDate, t.endDate));
            var app = getTaskGanttAppearance(t);
            showGanttTooltip(
              '<div class="tf-gantt-tt-title">' + escapeHtml(t.id + " · " + t.title) + "</div>" +
              '<div class="tf-gantt-tt-meta">' +
              escapeHtml(formatShortDate(t.startDate) + " – " + formatShortDate(t.endDate) + " (" + dur + "d)") +
              " · " + escapeHtml(TEAM_MEMBERS[t.assigneeId] || t.assigneeId) +
              " · " + app.progress + "%</div>",
              e.clientX,
              e.clientY
            );
            return;
          }
        }
        var msEl = e.target.closest("[data-gantt-ms-id]");
        if (msEl) {
          var mid = msEl.getAttribute("data-gantt-ms-id");
          var ms = DEFAULT_MILESTONES.find(function (m) { return m.id === mid; });
          if (ms) {
            showGanttTooltip(
              '<div class="tf-gantt-tt-title">Milestone · ' + escapeHtml(ms.title) + "</div>" +
              '<div class="tf-gantt-tt-meta">Target Date: ' + escapeHtml(formatShortDate(ms.date)) + "</div>",
              e.clientX,
              e.clientY
            );
            return;
          }
        }
        hideGanttTooltip();
      });

      splitEl.addEventListener("mouseleave", hideGanttTooltip);

      // Horizontal Drag & Resize for Gantt Bars
      splitEl.addEventListener("mousedown", function (e) {
        if (e.button !== 0 || !ganttGeometry) return;
        var resizeHandle = e.target.closest("[data-gantt-resize]");
        var barEl = e.target.closest("[data-gantt-bar-id]");
        if (!barEl) return;

        var taskId = barEl.getAttribute("data-gantt-bar-id");
        var task = state.tasks.find(function (t) { return t.id === taskId; });
        if (!task) return;

        e.preventDefault();
        ganttInteraction = {
          mode: resizeHandle ? "resize" : "move",
          taskId: taskId,
          barEl: barEl,
          startX: e.clientX,
          origStart: task.startDate,
          origEnd: task.endDate,
          origLeft: parseFloat(barEl.style.left) || 0,
          origWidth: parseFloat(barEl.style.width) || ganttGeometry.pxPerDay,
          pxPerDay: ganttGeometry.pxPerDay,
          moved: false
        };
        barEl.classList.add("is-dragging");
      });
    }

    document.addEventListener("mousemove", function (e) {
      if (!ganttInteraction) return;
      var dx = e.clientX - ganttInteraction.startX;
      if (Math.abs(dx) > 4) ganttInteraction.moved = true;
      var deltaDays = Math.round(dx / ganttInteraction.pxPerDay);

      if (ganttInteraction.mode === "move") {
        ganttInteraction.barEl.style.left = (ganttInteraction.origLeft + deltaDays * ganttInteraction.pxPerDay) + "px";
      } else {
        var nextW = Math.max(ganttInteraction.pxPerDay, ganttInteraction.origWidth + deltaDays * ganttInteraction.pxPerDay);
        ganttInteraction.barEl.style.width = nextW + "px";
      }
    });

    document.addEventListener("mouseup", function (e) {
      if (!ganttInteraction) return;
      var act = ganttInteraction;
      ganttInteraction = null;
      act.barEl.classList.remove("is-dragging");

      if (!act.moved) return;
      suppressNextGanttClick = true;

      var dx = e.clientX - act.startX;
      var deltaDays = Math.round(dx / act.pxPerDay);
      if (deltaDays === 0) {
        renderGantt();
        return;
      }

      var task = state.tasks.find(function (t) { return t.id === act.taskId; });
      if (task) {
        if (act.mode === "move") {
          task.startDate = addDaysIso(act.origStart, deltaDays);
          task.endDate = addDaysIso(act.origEnd, deltaDays);
        } else {
          var candEnd = addDaysIso(act.origEnd, deltaDays);
          if (diffDaysIso(task.startDate, candEnd) >= 1) {
            task.endDate = candEnd;
          }
        }
        task.dueLabel = formatShortDate(task.endDate);
        if (task.ganttTrailing) {
          task.ganttTrailing = task.id + " (" + Math.max(1, diffDaysIso(task.startDate, task.endDate)) + "d)";
        }
        saveState();
        renderGantt();
        renderBoard();
        showToast("Rescheduled " + task.id + " (" + formatShortDate(task.startDate) + " – " + formatShortDate(task.endDate) + ")");
      }
    });

    window.addEventListener("resize", function () {
      if (state.activeTab === "gantt") {
        renderGantt();
      }
    });
  }

  function bindModal() {
    var backdrop = document.getElementById("kb-modal-backdrop");
    var closeBtn = document.getElementById("kb-modal-close");
    var cancelBtn = document.getElementById("kb-form-cancel");
    var deleteBtn = document.getElementById("kb-form-delete");
    var form = document.getElementById("kb-task-form");

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) closeModal();
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener("click", function () {
        var taskId = document.getElementById("kb-form-task-id").value;
        state.tasks = state.tasks.filter(function (t) {
          return t.id !== taskId;
        });
        saveState();
        closeModal();
        renderBoard();
        if (state.activeTab === "gantt") renderGantt();
        showToast("Deleted " + taskId);
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var existingId = document.getElementById("kb-form-task-id").value;
        var title = document.getElementById("kb-form-title").value.trim();
        if (!title) return;

        var status = document.getElementById("kb-form-status").value;
        var priority = document.getElementById("kb-form-priority").value;
        var assigneeId = document.getElementById("kb-form-assignee").value;
        var phaseId = document.getElementById("kb-form-phase").value || "phase-2";
        var startDate = document.getElementById("kb-form-start").value || "2025-10-25";
        var endDate = document.getElementById("kb-form-end").value || startDate;
        if (diffDaysIso(startDate, endDate) < 1) {
          endDate = addDaysIso(startDate, 1);
        }

        var dueLabel = document.getElementById("kb-form-due").value.trim() || formatShortDate(endDate);
        var tags = document
          .getElementById("kb-form-tags")
          .value.split(",")
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean);
        var subTotal = Math.max(0, parseInt(document.getElementById("kb-form-subtotal").value, 10) || 0);
        var subDone = Math.min(
          subTotal,
          Math.max(0, parseInt(document.getElementById("kb-form-subdone").value, 10) || 0)
        );
        var subLabel =
          subTotal > 0
            ? subDone + "/" + subTotal + (status === "in-review" && subDone === subTotal ? " subtasks ready" : " subtasks")
            : "";
        var isCritical = !!document.getElementById("kb-form-critical").checked;

        if (existingId) {
          var task = state.tasks.find(function (t) {
            return t.id === existingId;
          });
          if (task) {
            task.title = title;
            task.status = status;
            task.priority = priority;
            task.assigneeId = assigneeId;
            task.phaseId = phaseId;
            task.startDate = startDate;
            task.endDate = endDate;
            task.critical = isCritical;
            task.dueLabel = dueLabel;
            task.overdue = dueLabel.toLowerCase() === "yesterday" && status !== "done";
            task.tags = tags;
            task.subtasksDone = subDone;
            task.subtasksTotal = subTotal;
            task.subtasksLabel = subLabel;
            task.showProgressBar = subTotal > 0 && status === "in-progress";
            if (status === "done") {
              task.ganttVisual = "done";
              task.ganttProgress = 100;
            } else if (subTotal > 0) {
              task.ganttProgress = Math.round((subDone / subTotal) * 100);
              task.ganttVisual = status === "in-progress" || task.ganttProgress > 0 ? "progress" : "planned";
            } else {
              task.ganttVisual = status === "in-progress" ? "progress" : "planned";
            }
          }
          showToast("Updated " + existingId);
        } else {
          var newId = nextTaskId();
          var newProg = status === "done" ? 100 : subTotal > 0 ? Math.round((subDone / subTotal) * 100) : status === "in-progress" ? 40 : 0;
          state.tasks.unshift({
            id: newId,
            status: status,
            priority: priority,
            title: title,
            tags: tags,
            subtasksDone: subDone,
            subtasksTotal: subTotal,
            subtasksLabel: subLabel,
            showProgressBar: subTotal > 0 && status === "in-progress",
            dueLabel: dueLabel,
            overdue: dueLabel.toLowerCase() === "yesterday" && status !== "done",
            commentsCount: 0,
            attachmentsCount: 0,
            assigneeId: assigneeId,
            showInGantt: true,
            phaseId: phaseId,
            ganttOrder: 50,
            startDate: startDate,
            endDate: endDate,
            ganttProgress: newProg,
            ganttVisual: status === "done" ? "done" : status === "in-progress" || newProg > 0 ? "progress" : "planned",
            critical: isCritical,
            dependsOn: null
          });
          showToast("Created " + newId);
        }

        saveState();
        closeModal();
        renderBoard();
        if (state.activeTab === "gantt") renderGantt();
      });
    }
  }

  function bindGlobalDismiss() {
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".tf-popover, .tf-dropdown, .tf-popover-anchor")) {
        closeAllPopovers();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeAllPopovers();
        closeModal();
        if (state.gantt.fullscreen) {
          state.gantt.fullscreen = false;
          saveState();
          renderGantt();
        }
      }
    });
  }

  function init() {
    renderAll();
    bindShell();
    bindFiltersAndActions();
    bindBoardInteractions();
    bindGanttInteractions();
    bindModal();
    bindGlobalDismiss();
  }

  window.TaskFlowApp = {
    getState: function () {
      return state;
    },
    switchTab: switchTab,
    switchPage: switchPage,
    renderAll: renderAll,
    renderGantt: renderGantt
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
