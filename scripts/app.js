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
    ER: "Elena Rostova",
    DK: "David Kim"
  };

  var ANALYTICS_MEMBERS = [
    { id: "SC", name: "Sarah Chen", role: "Cloud Platform Lead", baseDone: 7, baseProg: 3, baseBlk: 1 },
    { id: "MV", name: "Marcus Vance", role: "Security & IAM Architect", baseDone: 6, baseProg: 2, baseBlk: 0 },
    { id: "ER", name: "Elena Rostova", role: "Core Infrastructure SRE", baseDone: 5, baseProg: 2, baseBlk: 0 },
    { id: "AR", name: "Alex Rivera", role: "Executive Architect & Admin", baseDone: 4, baseProg: 0, baseBlk: 0 },
    { id: "DK", name: "David Kim", role: "Frontend & Portal Lead", baseDone: 5, baseProg: 1, baseBlk: 0 }
  ];

  var ANALYTICS_ARCHIVE_BASE = {
    done: 37,
    "in-progress": 16,
    "in-review": 1,
    todo: 0,
    overdue: 6,
    criticalBlockers: 1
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
      analytics: {
        mode: "cumulative"
      },
      activeDetailTaskId: null,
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
      if (!parsed.analytics) {
        parsed.analytics = { mode: "cumulative" };
      }
      if (parsed.activeDetailTaskId === undefined) parsed.activeDetailTaskId = null;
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
  var analyticsHoverStatus = null;
  var detailUi = {
    editingDesc: false,
    addingSubtask: false,
    showEarlierComments: false,
    addingTag: false,
    addingAssignee: false
  };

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
     Multi-Page Navigation & Routing
     ========================================================= */
  function getCurrentPageKind() {
    return (document.body && document.body.getAttribute("data-tf-page")) || "kanban";
  }

  function getUrlParams() {
    try {
      return new URLSearchParams(window.location.search || "");
    } catch (_err) {
      return null;
    }
  }

  function getPageUrl(pageFile, query) {
    return "./" + pageFile + (query ? "?" + query : "");
  }

  function switchPage(pageName) {
    state.activePage = pageName;
    state.activeDetailTaskId = null;
    saveState();

    if (pageName === "team") {
      if (getCurrentPageKind() !== "team") {
        window.location.href = getPageUrl("team.html");
      }
      return;
    }
    if (getCurrentPageKind() !== "kanban") {
      window.location.href = getPageUrl("kanban.html");
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    saveState();

    var targetMap = {
      kanban: "kanban.html",
      gantt: "gantt.html",
      analytics: "analytics.html"
    };
    var targetFile = targetMap[tabName] || "kanban.html";
    if (getCurrentPageKind() !== tabName) {
      window.location.href = getPageUrl(targetFile);
      return;
    }

    if (tabName === "gantt") {
      renderGantt();
    } else if (tabName === "kanban") {
      renderBoard();
    } else if (tabName === "analytics") {
      renderAnalytics();
    }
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
    var pageKind = getCurrentPageKind();
    renderFiltersUI();

    if (pageKind === "task-details") {
      var params = getUrlParams();
      var requestedId = params ? params.get("id") : null;
      var targetTask =
        (requestedId && state.tasks.find(function (t) { return t.id === requestedId; })) ||
        state.tasks.find(function (t) { return t.id === "CLD-1018"; }) ||
        state.tasks[0];
      if (targetTask) {
        state.activeDetailTaskId = targetTask.id;
        saveState();
        renderTaskDetail();
      }
      return;
    }

    if (pageKind === "gantt") {
      state.activePage = "projects";
      state.activeTab = "gantt";
      renderGantt();
      return;
    }

    if (pageKind === "analytics") {
      state.activePage = "projects";
      state.activeTab = "analytics";
      renderAnalytics();
      return;
    }

    if (pageKind === "team") {
      state.activePage = "team";
      return;
    }

    state.activePage = "projects";
    state.activeTab = "kanban";
    renderBoard();
  }

  /* =========================================================
     Analytics Dashboard (Image 4)
     ========================================================= */
  function computeAnalyticsData() {
    var counts = {
      done: ANALYTICS_ARCHIVE_BASE.done,
      "in-progress": ANALYTICS_ARCHIVE_BASE["in-progress"],
      "in-review": ANALYTICS_ARCHIVE_BASE["in-review"],
      todo: ANALYTICS_ARCHIVE_BASE.todo
    };
    var overdueCount = ANALYTICS_ARCHIVE_BASE.overdue;
    var criticalBlockers = ANALYTICS_ARCHIVE_BASE.criticalBlockers;

    state.tasks.forEach(function (t) {
      if (counts[t.status] !== undefined) counts[t.status] += 1;
      if (t.overdue && t.status !== "done") {
        overdueCount += 1;
        if (t.priority === "Critical") criticalBlockers += 1;
      }
    });

    var total = counts.done + counts["in-progress"] + counts["in-review"] + counts.todo;
    var completedPct = total > 0 ? ((counts.done / total) * 100).toFixed(1) : "0.0";
    var inProgPct = total > 0 ? ((counts["in-progress"] / total) * 100).toFixed(1) : "0.0";
    var overduePct = total > 0 ? ((overdueCount / total) * 100).toFixed(1) : "0.0";

    var members = ANALYTICS_MEMBERS.map(function (m) {
      var done = m.baseDone;
      var prog = m.baseProg;
      var blk = m.baseBlk;
      state.tasks.forEach(function (t) {
        if (t.assigneeId !== m.id) return;
        if (t.status === "done") done += 1;
        else if (t.overdue) blk += 1;
        else prog += 1;
      });
      var mTotal = done + prog + blk;
      return {
        id: m.id,
        name: m.name,
        role: m.role,
        done: done,
        prog: prog,
        blk: blk,
        total: mTotal
      };
    });

    return {
      total: total,
      counts: counts,
      completedPct: completedPct,
      inProgPct: inProgPct,
      overdueCount: overdueCount,
      overduePct: overduePct,
      criticalBlockers: criticalBlockers,
      members: members
    };
  }

  function buildDonutSvg(data) {
    var r = 74;
    var c = 2 * Math.PI * r;
    var segments = [
      { key: "done", label: "Completed", color: "#18181b", value: data.counts.done },
      { key: "in-progress", label: "In Progress", color: "#0066cc", value: data.counts["in-progress"] },
      { key: "in-review", label: "In Review", color: "#f59e0b", value: data.counts["in-review"] },
      { key: "todo", label: "To Do", color: "#cbd5e1", value: data.counts.todo }
    ];

    var offset = 0;
    var circles = segments
      .map(function (seg) {
        if (seg.value <= 0 || data.total <= 0) return "";
        var segLen = (seg.value / data.total) * c;
        var isDimmed = analyticsHoverStatus && analyticsHoverStatus !== seg.key;
        var sw = analyticsHoverStatus === seg.key ? 26 : 23;
        var html =
          '<circle class="tf-an-donut-slice" cx="100" cy="100" r="' +
          r +
          '" fill="none" stroke="' +
          seg.color +
          '" stroke-width="' +
          sw +
          '" stroke-dasharray="' +
          segLen.toFixed(2) +
          " " +
          c.toFixed(2) +
          '" stroke-dashoffset="' +
          (-offset).toFixed(2) +
          '" opacity="' +
          (isDimmed ? "0.32" : "1") +
          '" transform="rotate(-90 100 100)" data-an-status="' +
          seg.key +
          '" />';
        offset += segLen;
        return html;
      })
      .join("");

    var centerVal = data.total;
    var centerLbl = "TOTAL TASKS";
    if (analyticsHoverStatus) {
      var found = segments.find(function (s) {
        return s.key === analyticsHoverStatus;
      });
      if (found) {
        centerVal = found.value;
        centerLbl = found.label.toUpperCase();
      }
    }

    return (
      '<svg class="tf-an-donut-svg" viewBox="0 0 200 200" aria-label="Tasks by status donut chart">' +
      '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="#f1f5f9" stroke-width="23" />' +
      circles +
      '<text x="100" y="96" text-anchor="middle" class="tf-an-donut-center-val tabular-nums">' +
      centerVal +
      "</text>" +
      '<text x="100" y="114" text-anchor="middle" class="tf-an-donut-center-lbl">' +
      escapeHtml(centerLbl) +
      "</text>" +
      "</svg>"
    );
  }

  function buildProgressChartSvg(data, mode) {
    var w = 860;
    var h = 236;
    var padL = 42;
    var padR = 26;
    var padT = 34;
    var padB = 34;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;

    var points = [];
    var yMax = 75;
    var ySteps = [0, 15, 30, 45, 60, 75];
    var showScopeLine = false;
    var showProjection = false;

    if (mode === "weekly") {
      var wk4Actual = Math.max(4, data.counts.done - 30);
      yMax = Math.max(25, Math.ceil(Math.max(wk4Actual, 20) / 5) * 5);
      ySteps = [0, Math.round(yMax * 0.25), Math.round(yMax * 0.5), Math.round(yMax * 0.75), yMax];
      points = [
        { label: "Wk 1 (Oct 1–7)", xRatio: 0.06, actual: 6, ideal: 15 },
        { label: "Wk 2 (Oct 8–14)", xRatio: 0.35, actual: 11, ideal: 17 },
        { label: "Wk 3 (Oct 15–21)", xRatio: 0.65, actual: 13, ideal: 17 },
        { label: "Wk 4 (Oct 22–28)", xRatio: 0.94, actual: wk4Actual, ideal: 19, isToday: true }
      ];
    } else if (mode === "daily") {
      yMax = 10;
      ySteps = [0, 2, 4, 6, 8, 10];
      var dailyVals = [2, 3, 2, 4, 3, 5, 4, 6, 4, 5, Math.max(2, data.counts.done - 38)];
      var dailyDates = ["Oct 14", "Oct 15", "Oct 16", "Oct 17", "Oct 18", "Oct 19", "Oct 20", "Oct 21", "Oct 22", "Oct 23", "Oct 24"];
      points = dailyDates.map(function (lbl, idx) {
        return {
          label: lbl,
          xRatio: idx / (dailyDates.length - 1),
          actual: dailyVals[idx],
          ideal: 3.5,
          isToday: idx === dailyDates.length - 1
        };
      });
    } else {
      showScopeLine = true;
      showProjection = true;
      yMax = Math.max(75, Math.ceil((data.total + 6) / 15) * 15);
      var step = Math.round(yMax / 5);
      ySteps = [0, step, step * 2, step * 3, step * 4, yMax];
      var doneNow = data.counts.done;
      var scaleFactor = doneNow / 42;
      var forecast = Math.min(data.total, doneNow + 14);
      points = [
        { label: "Oct 1", xRatio: 0.0, actual: 0, ideal: 0 },
        { label: "Oct 5", xRatio: 0.148, actual: Math.round(7 * scaleFactor), ideal: Math.round(data.total * 0.148) },
        { label: "Oct 10", xRatio: 0.333, actual: Math.round(16 * scaleFactor), ideal: Math.round(data.total * 0.333) },
        { label: "Oct 15", xRatio: 0.518, actual: Math.round(25 * scaleFactor), ideal: Math.round(data.total * 0.518) },
        { label: "Oct 18", xRatio: 0.63, actual: Math.round(33 * scaleFactor), ideal: Math.round(data.total * 0.63), milestone: "Oct 18: Core VNet Gateway" },
        { label: "Oct 20", xRatio: 0.703, actual: Math.round(36 * scaleFactor), ideal: Math.round(data.total * 0.703) },
        { label: "Oct 24", xRatio: 0.851, actual: doneNow, ideal: Math.round(data.total * 0.851), isToday: true },
        { label: "Oct 28", xRatio: 1.0, actual: forecast, ideal: data.total, isForecast: true }
      ];
    }

    function xPos(ratio) {
      return padL + ratio * plotW;
    }

    function yPos(val) {
      return padT + plotH - (Math.min(yMax, Math.max(0, val)) / yMax) * plotH;
    }

    var gridHtml = ySteps
      .map(function (yv) {
        var yy = yPos(yv);
        return (
          '<line x1="' + padL + '" y1="' + yy + '" x2="' + (w - padR) + '" y2="' + yy + '" stroke="' + (yv === 0 ? "#cbd5e1" : "#f1f5f9") + '" stroke-width="1" />' +
          '<text x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end" fill="#94a3b8" font-size="10.5" font-weight="500">' + yv + "</text>"
        );
      })
      .join("");

    var scopeHtml = "";
    if (showScopeLine) {
      var sy = yPos(data.total);
      scopeHtml =
        '<line x1="' + padL + '" y1="' + sy + '" x2="' + (w - padR) + '" y2="' + sy + '" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="4 4" />' +
        '<text x="' + (w - padR - 4) + '" y="' + (sy - 5) + '" text-anchor="end" fill="#64748b" font-size="10.5" font-weight="600">Total Scope: ' + data.total + "</text>";
    }

    var idealPath = points
      .map(function (p, i) {
        return (i === 0 ? "M " : "L ") + xPos(p.xRatio).toFixed(1) + " " + yPos(p.ideal).toFixed(1);
      })
      .join(" ");

    var solidPts = showProjection ? points.filter(function (p) { return !p.isForecast; }) : points;
    var forecastPt = showProjection ? points[points.length - 1] : null;
    var todayPt = solidPts[solidPts.length - 1];

    var actualPath = solidPts
      .map(function (p, i) {
        return (i === 0 ? "M " : "L ") + xPos(p.xRatio).toFixed(1) + " " + yPos(p.actual).toFixed(1);
      })
      .join(" ");

    var areaPath =
      actualPath +
      " L " +
      xPos(todayPt.xRatio).toFixed(1) +
      " " +
      yPos(0).toFixed(1) +
      " L " +
      xPos(solidPts[0].xRatio).toFixed(1) +
      " " +
      yPos(0).toFixed(1) +
      " Z";

    var projHtml = "";
    if (forecastPt && todayPt) {
      projHtml =
        '<line x1="' +
        xPos(todayPt.xRatio).toFixed(1) +
        '" y1="' +
        yPos(todayPt.actual).toFixed(1) +
        '" x2="' +
        xPos(forecastPt.xRatio).toFixed(1) +
        '" y2="' +
        yPos(forecastPt.actual).toFixed(1) +
        '" stroke="#0066cc" stroke-width="2" stroke-dasharray="4 4" />';
    }

    var calloutsHtml = "";
    points.forEach(function (p) {
      var px = xPos(p.xRatio);
      var py = yPos(p.actual);
      if (p.milestone) {
        calloutsHtml +=
          '<line x1="' + px + '" y1="' + (padT + 14) + '" x2="' + px + '" y2="' + py + '" stroke="#94a3b8" stroke-width="1" />' +
          '<rect x="' + (px - 76) + '" y="' + (padT - 8) + '" width="152" height="22" rx="3" fill="#18181b" />' +
          '<text x="' + px + '" y="' + (padT + 6) + '" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="600">' + escapeHtml(p.milestone) + "</text>";
      }
      if (p.isToday) {
        calloutsHtml +=
          '<line x1="' + px + '" y1="' + (padT + 10) + '" x2="' + px + '" y2="' + yPos(0) + '" stroke="#0066cc" stroke-width="1.2" stroke-dasharray="3 3" />' +
          '<rect x="' + (px - 48) + '" y="' + (padT - 14) + '" width="96" height="22" rx="3" fill="#0066cc" />' +
          '<text x="' + px + '" y="' + (padT) + '" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700">' +
          (mode === "cumulative" ? "Oct 24: Today" : escapeHtml(p.label)) +
          "</text>";
      }
    });

    var xLabelsHtml = points
      .filter(function (p) { return !p.milestone; })
      .map(function (p) {
        var px = xPos(p.xRatio);
        return (
          '<text x="' + px + '" y="' + (h - 10) + '" text-anchor="middle" fill="' + (p.isToday ? "#0f172a" : "#64748b") + '" font-size="10.5" font-weight="' + (p.isToday ? "700" : "500") + '">' +
          escapeHtml(p.label) +
          "</text>"
        );
      })
      .join("");

    var dotsHtml = solidPts
      .map(function (p) {
        var px = xPos(p.xRatio);
        var py = yPos(p.actual);
        return (
          '<circle class="tf-an-chart-point" cx="' +
          px +
          '" cy="' +
          py +
          '" r="' +
          (p.isToday ? "5" : "3.5") +
          '" fill="#0066cc" stroke="#ffffff" stroke-width="1.8" data-an-pt-label="' +
          escapeHtml(p.label) +
          '" data-an-pt-actual="' +
          p.actual +
          '" data-an-pt-ideal="' +
          p.ideal +
          '" />'
        );
      })
      .join("");

    return (
      '<svg class="tf-an-line-svg" viewBox="0 0 ' + w + " " + h + '" aria-label="Project progress over time chart">' +
      "<defs>" +
      '<linearGradient id="tf-an-area-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#0066cc" stop-opacity="0.18" />' +
      '<stop offset="100%" stop-color="#0066cc" stop-opacity="0.01" />' +
      "</linearGradient>" +
      "</defs>" +
      gridHtml +
      scopeHtml +
      '<path d="' + idealPath + '" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 4" />' +
      '<path d="' + areaPath + '" fill="url(#tf-an-area-grad)" />' +
      '<path d="' + actualPath + '" fill="none" stroke="#0066cc" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />' +
      projHtml +
      calloutsHtml +
      dotsHtml +
      xLabelsHtml +
      "</svg>"
    );
  }

  function renderAnalytics() {
    var panel = document.getElementById("panel-analytics");
    if (!panel) return;

    var data = computeAnalyticsData();
    var mode = (state.analytics && state.analytics.mode) || "cumulative";
    var modeSubtitle =
      mode === "weekly"
        ? "Weekly completed throughput vs target velocity (Oct 1 - Oct 28)"
        : mode === "daily"
          ? "Daily task completion throughput vs target pace (Oct 14 - Oct 24)"
          : "Cumulative completed tasks vs planned velocity baseline (Oct 1 - Oct 28)";

    var statusTiles = [
      { key: "done", label: "Completed", color: "#18181b", count: data.counts.done },
      { key: "in-progress", label: "In Progress", color: "#0066cc", count: data.counts["in-progress"] },
      { key: "in-review", label: "In Review", color: "#f59e0b", count: data.counts["in-review"] },
      { key: "todo", label: "To Do", color: "#cbd5e1", count: data.counts.todo }
    ];

    var statusTilesHtml = statusTiles
      .map(function (st) {
        var pct = data.total > 0 ? Math.round((st.count / data.total) * 100) : 0;
        return (
          '<button type="button" class="tf-an-status-tile' +
          (analyticsHoverStatus === st.key ? " is-highlighted" : "") +
          '" data-an-status="' +
          st.key +
          '">' +
          '<span class="tf-an-status-name">' +
          '<span class="tf-an-dot" style="background:' + st.color + '"></span>' +
          "<span>" + escapeHtml(st.label) + "</span>" +
          "</span>" +
          '<span class="tabular-nums"><span class="tf-an-status-val">' + st.count + '</span><span class="tf-an-status-pct">(' + pct + "%)</span></span>" +
          "</button>"
        );
      })
      .join("");

    var workloadHtml = data.members
      .map(function (m) {
        var denom = Math.max(1, m.total);
        var doneW = (m.done / denom) * 100;
        var progW = (m.prog / denom) * 100;
        var blkW = (m.blk / denom) * 100;
        var summaryParts = [m.done + " done", m.prog + " prog"];
        if (m.blk > 0) summaryParts.push(m.blk + " blk");

        return (
          '<div class="tf-an-member-row">' +
          '<div class="tf-an-member-top">' +
          '<div class="tf-an-member-info">' +
          '<span class="tf-an-member-avatar is-' + m.id.toLowerCase() + '">' + escapeHtml(m.id) + "</span>" +
          '<span class="tf-an-member-name">' + escapeHtml(m.name) + "</span>" +
          '<span class="tf-an-member-role">' + escapeHtml(m.role) + "</span>" +
          "</div>" +
          '<span class="tf-an-member-stats tabular-nums">' +
          m.total + " tasks (" + summaryParts.join(", ") + ")" +
          "</span>" +
          "</div>" +
          '<div class="tf-an-stack-bar" aria-label="' + escapeHtml(m.name) + ' task allocation">' +
          '<span class="tf-an-stack-seg is-done" style="width:' + doneW.toFixed(1) + '%"></span>' +
          '<span class="tf-an-stack-seg is-prog" style="width:' + progW.toFixed(1) + '%"></span>' +
          (m.blk > 0 ? '<span class="tf-an-stack-seg is-blk" style="width:' + blkW.toFixed(1) + '%"></span>' : "") +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    panel.innerHTML =
      '<div class="tf-an-kpi-grid">' +
      // KPI 1: Total Tasks
      '<article class="tf-an-card tf-an-kpi-card">' +
      '<div class="tf-an-kpi-top">' +
      '<span class="tf-an-kpi-label">TOTAL TASKS</span>' +
      '<span class="tf-an-kpi-badge is-neutral">100% SCOPED</span>' +
      "</div>" +
      '<div class="tf-an-kpi-main">' +
      '<span class="tf-an-kpi-value tabular-nums">' + data.total + "</span>" +
      '<svg width="46" height="20" viewBox="0 0 46 20" fill="none" aria-hidden="true">' +
      '<polyline points="2,16 12,13 20,17 31,9 38,11 44,3" stroke="#0066cc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />' +
      "</svg>" +
      "</div>" +
      '<div class="tf-an-kpi-foot is-strong">+12 this week</div>' +
      "</article>" +
      // KPI 2: Completed Tasks
      '<article class="tf-an-card tf-an-kpi-card">' +
      '<div class="tf-an-kpi-top">' +
      '<span class="tf-an-kpi-label">COMPLETED<br />TASKS</span>' +
      '<span class="tf-an-kpi-badge is-blue">&#8599; +8 VS LAST WK</span>' +
      "</div>" +
      '<div class="tf-an-kpi-main">' +
      '<span class="tf-an-kpi-value tabular-nums">' + data.counts.done + "</span>" +
      '<span class="tf-an-kpi-right is-blue tabular-nums">' + data.completedPct + "%</span>" +
      "</div>" +
      '<div class="tf-an-kpi-bar" aria-hidden="true"><div class="tf-an-kpi-bar-fill" style="width:' + data.completedPct + '%"></div></div>' +
      "</article>" +
      // KPI 3: In Progress
      '<article class="tf-an-card tf-an-kpi-card">' +
      '<div class="tf-an-kpi-top">' +
      '<span class="tf-an-kpi-label">IN PROGRESS</span>' +
      '<span class="tf-an-kpi-badge is-blue">ON TRACK</span>' +
      "</div>" +
      '<div class="tf-an-kpi-main">' +
      '<span class="tf-an-kpi-value tabular-nums">' + data.counts["in-progress"] + "</span>" +
      '<span class="tf-an-kpi-right is-pool tabular-nums">' + data.inProgPct + "% of pool</span>" +
      "</div>" +
      '<div class="tf-an-kpi-foot">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>' +
      "<span>Currently active</span>" +
      "</div>" +
      "</article>" +
      // KPI 4: Overdue Tasks
      '<article class="tf-an-card tf-an-kpi-card">' +
      '<div class="tf-an-kpi-top">' +
      '<span class="tf-an-kpi-label">OVERDUE<br />TASKS</span>' +
      '<span class="tf-an-kpi-badge is-red">&#9888; ' + data.criticalBlockers + " CRITICAL BLOCKERS</span>" +
      "</div>" +
      '<div class="tf-an-kpi-main">' +
      '<span class="tf-an-kpi-value is-red tabular-nums">' + data.overdueCount + "</span>" +
      '<span class="tf-an-kpi-right is-red tabular-nums">' + data.overduePct + "% risk</span>" +
      "</div>" +
      '<div class="tf-an-kpi-foot is-red">' +
      "<strong>!</strong> <span>Requires technical attention</span>" +
      "</div>" +
      "</article>" +
      "</div>" +
      // Middle Row
      '<div class="tf-an-mid-grid">' +
      '<article class="tf-an-card">' +
      '<div class="tf-an-card-head">' +
      "<div>" +
      '<h2 class="tf-an-card-title">Tasks by Status</h2>' +
      '<p class="tf-an-card-sub">Distribution across ' + data.total + " total tracked tasks</p>" +
      "</div>" +
      "</div>" +
      '<div class="tf-an-donut-wrap" id="an-donut-wrap">' +
      buildDonutSvg(data) +
      "</div>" +
      '<div class="tf-an-status-grid">' +
      statusTilesHtml +
      "</div>" +
      "</article>" +
      '<article class="tf-an-card">' +
      '<div class="tf-an-card-head">' +
      "<div>" +
      '<h2 class="tf-an-card-title">Team Workload &amp; Allocation</h2>' +
      '<p class="tf-an-card-sub">Active capacity and assigned tasks per member</p>' +
      "</div>" +
      "</div>" +
      '<div class="tf-an-workload-list">' +
      workloadHtml +
      "</div>" +
      '<div class="tf-an-workload-legend">' +
      '<span class="tf-an-wl-item"><span class="tf-an-wl-box" style="background:#18181b"></span><span>Completed</span></span>' +
      '<span class="tf-an-wl-item"><span class="tf-an-wl-box" style="background:#0066cc"></span><span>In Progress</span></span>' +
      '<span class="tf-an-wl-item"><span class="tf-an-wl-box" style="background:#dc2626"></span><span>Overdue / Blocked</span></span>' +
      "</div>" +
      "</article>" +
      "</div>" +
      // Bottom Row: Project Progress Over Time
      '<article class="tf-an-card">' +
      '<div class="tf-an-card-head">' +
      "<div>" +
      '<h2 class="tf-an-card-title">Project Progress Over Time</h2>' +
      '<p class="tf-an-card-sub">' + escapeHtml(modeSubtitle) + "</p>" +
      "</div>" +
      '<div class="tf-an-progress-controls">' +
      '<div class="tf-an-line-legend">' +
      '<span class="tf-an-line-leg-item"><span class="tf-an-line-sample is-actual"></span><span>Actual Completed</span></span>' +
      '<span class="tf-an-line-leg-item"><span class="tf-an-line-sample is-ideal"></span><span>Ideal Baseline</span></span>' +
      '<span class="tf-an-line-leg-item"><span class="tf-an-line-sample is-scope"></span><span>Total Scope (' + data.total + ")</span></span>" +
      "</div>" +
      '<div class="tf-an-seg-group" role="group" aria-label="Progress chart granularity">' +
      '<button type="button" class="tf-an-seg-btn' + (mode === "daily" ? " is-active" : "") + '" data-an-mode="daily">Daily</button>' +
      '<button type="button" class="tf-an-seg-btn' + (mode === "weekly" ? " is-active" : "") + '" data-an-mode="weekly">Weekly</button>' +
      '<button type="button" class="tf-an-seg-btn' + (mode === "cumulative" ? " is-active" : "") + '" data-an-mode="cumulative">Cumulative</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="tf-an-chart-wrap">' +
      buildProgressChartSvg(data, mode) +
      "</div>" +
      "</article>";
  }

  function bindAnalyticsInteractions() {
    var panel = document.getElementById("panel-analytics");
    if (!panel) return;

    panel.addEventListener("click", function (e) {
      var modeBtn = e.target.closest("[data-an-mode]");
      if (modeBtn) {
        if (!state.analytics) state.analytics = {};
        state.analytics.mode = modeBtn.getAttribute("data-an-mode");
        saveState();
        renderAnalytics();
        return;
      }

      var statusEl = e.target.closest("[data-an-status]");
      if (statusEl) {
        var key = statusEl.getAttribute("data-an-status");
        analyticsHoverStatus = analyticsHoverStatus === key ? null : key;
        renderAnalytics();
      }
    });

    panel.addEventListener("mousemove", function (e) {
      var pt = e.target.closest("[data-an-pt-label]");
      if (pt) {
        var lbl = pt.getAttribute("data-an-pt-label");
        var act = pt.getAttribute("data-an-pt-actual");
        var ideal = pt.getAttribute("data-an-pt-ideal");
        showGanttTooltip(
          '<div class="tf-gantt-tt-title">' + escapeHtml(lbl) + "</div>" +
          '<div class="tf-gantt-tt-meta">Actual Completed: <strong>' + escapeHtml(act) + "</strong> · Ideal Baseline: <strong>" + escapeHtml(ideal) + "</strong></div>",
          e.clientX,
          e.clientY
        );
        return;
      }
      hideGanttTooltip();
    });

    panel.addEventListener("mouseleave", function () {
      hideGanttTooltip();
    });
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
        if (navBtn.tagName === "A" && navBtn.getAttribute("href") && navBtn.getAttribute("href").charAt(0) !== "#") {
          return;
        }
        if (navBtn.tagName === "A") e.preventDefault();
        switchPage(navBtn.getAttribute("data-nav-page"));
        return;
      }

      var tabBtn = e.target.closest("[data-tab]");
      if (tabBtn) {
        if (tabBtn.tagName === "A" && tabBtn.getAttribute("href") && tabBtn.getAttribute("href").charAt(0) !== "#") {
          return;
        }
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
        if (taskId) openTaskDetail(taskId);
      }
    });

    boardEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var card = e.target.closest(".tf-kb-card");
        if (card) {
          var taskId = card.getAttribute("data-task-id");
          if (taskId) openTaskDetail(taskId);
        }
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
        if (tid) openTaskDetail(tid);
        return;
      }

      var barEl = e.target.closest("[data-gantt-bar-id]");
      if (barEl) {
        if (suppressNextGanttClick) {
          suppressNextGanttClick = false;
          return;
        }
        var bid = barEl.getAttribute("data-gantt-bar-id");
        if (bid) openTaskDetail(bid);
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
      if (getCurrentPageKind() === "gantt") {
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
        if (getCurrentPageKind() === "task-details" && state.activeDetailTaskId === taskId) {
          closeTaskDetail();
        } else {
          renderAll();
        }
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
            if (task.detailsHydrated) {
              task.detailTags = tags.slice();
              task.detailDueIso = endDate;
              task.updatedMeta = "Updated just now by Alex Rivera";
            }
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
        renderAll();
      });
    }
  }

  /* =========================================================
     Task Details View (Image 1)
     ========================================================= */
  var MEMBER_TITLES = {
    SC: { role: "Cloud Platform Lead", sub: "Primary · Cloud Lead", secondarySub: "Secondary · Cloud Lead" },
    MV: { role: "Security & IAM", sub: "Primary · Security", secondarySub: "Secondary · Security" },
    ER: { role: "Core Infrastructure SRE", sub: "Primary · Infrastructure", secondarySub: "Secondary · SRE" },
    AR: { role: "Executive Architect & Admin", sub: "Primary · Architecture", secondarySub: "Secondary · Admin" },
    DK: { role: "Frontend & Portal Lead", sub: "Primary · Portal", secondarySub: "Secondary · Frontend" }
  };

  function ensureTaskDetails(task) {
    if (task.detailsHydrated) return task;
    task.detailsHydrated = true;

    if (task.id === "CLD-1018") {
      task.detailCategories = ["INFRASTRUCTURE", "MULTI-REGION", "FAILOVER SPEC"];
      task.detailSubtitle = "Architecture RFC #492 · Active-Passive Ingress Failover Cluster with synthetic probe verification";
      task.detailDescription =
        "Provision an enterprise-grade automated DNS failover architecture leveraging dual-region egress gateways spanning `us-east-1` (Primary) and `us-west-2` (Secondary Hot Standby). The system integrates Route 53 latency routing policies coupled with Azure Traffic Manager health-probe endpoints.\n\n" +
        "Health check threshold is configured to 3 consecutive sample failures across a 10-second polling cadence, triggering an autonomous failover with TTL clamped to 30 seconds. Zero handshake interruption must be validated for ongoing mTLS connections across the edge proxy network.";
      task.detailCodeTitle = "TERRAFORM POLICY FRAGMENT (MAIN.TF)";
      task.detailCodeLang = "HCL v1.6.2";
      task.detailCode =
        'resource "aws_route53_record" "failover_routing" {\n' +
        '  zone_id = var.contoso_primary_zone_id\n' +
        '  name    = "api.cloud.contoso.internal"\n' +
        '  type    = "A"\n\n' +
        '  failover_routing_policy {\n' +
        '    type = "PRIMARY"\n' +
        '  }\n\n' +
        '  set_identifier  = "primary-us-east-cluster"\n' +
        '  health_check_id = aws_route53_health_check.east_ingress_probe.id\n' +
        '  alias {\n' +
        '    name                   = module.east_alb.dns_name\n' +
        '    zone_id                = module.east_alb.zone_id\n' +
        '    evaluate_target_health = true\n' +
        '  }\n' +
        '}';
      task.detailSubtasks = [
        { id: "st-1", text: "Configure health check probes on US-East-1 and US-West-2 ingress gateways", assigneeId: "SC", done: true },
        { id: "st-2", text: "Provision Terraform state backend on Azure Blob with lease locking", assigneeId: "AR", done: true },
        { id: "st-3", text: "Setup automated DNS failover TTL to 30 seconds for disaster recovery testing", assigneeId: "ER", done: true },
        { id: "st-4", text: "Implement CloudWatch / Azure Monitor latency alarms and synthetic transactions", assigneeId: "MV", done: true },
        { id: "st-5", text: "Execute chaos testing drill simulating regional datacenter drop", assigneeId: "SC", done: true },
        { id: "st-6", text: "Validate zero dropped active TLS handshakes during split-brain simulation", assigneeId: "SC", done: true },
        { id: "st-7", text: "Write Runbook documentation in Confluence / Contoso Knowledge Hub", assigneeId: "AR", done: true },
        { id: "st-8", text: "Conduct security team sign-off for cross-regional SCIM endpoint exposure", assigneeId: "MV", done: false },
        { id: "st-9", text: "Final performance audit under 15k Req/sec synthetic load", assigneeId: "MV", done: false },
        { id: "st-10", text: "Update staging environment DNS records to production mirror", assigneeId: "SC", done: false }
      ];
      task.detailComments = [
        { id: "c-1", authorId: "AR", time: "2 days ago", text: "Initial RFC #492 approved by architecture board. Ensure Route 53 alias records preserve mTLS session tickets." },
        { id: "c-2", authorId: "ER", time: "1 day ago", text: "Completed TTL clamping verification on staging DNS resolver cluster." },
        { id: "c-3", authorId: "SC", time: "Yesterday", text: "Blob state backend lease locking is live in westus2 storage account." },
        { id: "c-4", authorId: "DK", time: "6 hours ago", text: "Dashboard telemetry endpoint hooked into Traffic Manager synthetic probe webhooks." },
        { id: "c-5", authorId: "SC", time: "2 hours ago", text: "Automated failover latency is currently clocking at 14.2s, well below the 30s SLA target. Health check probes are logging 100% heartbeat fidelity on Azure Traffic Manager. Ready for security audit." },
        { id: "c-6", authorId: "MV", time: "45 mins ago", text: "Reviewing cross-regional ingress IAM roles now. Looks fully compliant with Azure CIS benchmark 1.4. I will sign off on criterion #8 as soon as the synthetic traffic tests clear." }
      ];
      task.estimatedHours = 24;
      task.secondaryAssignees = ["MV"];
      task.reporterId = "AR";
      task.detailTags = ["Infrastructure", "Terraform", "High-Availability", "DNS-Policy"];
      task.detailStartLabel = "Oct 14, 09:30 UTC";
      task.detailCreatedLabel = "Oct 14, 09:30 UTC";
      task.detailDueIso = "2025-10-25";
      task.updatedMeta = "Updated 12 mins ago by Sarah Chen";
      task.commentsCount = task.detailComments.length;
      return task;
    }

    task.detailCategories = (task.tags && task.tags.length ? task.tags : ["CLOUD MIGRATION"]).map(function (tg) {
      return tg.toUpperCase();
    });
    task.detailSubtitle = "Azure Cloud Migration Phase 2 · Tracked work item " + task.id + " under PRJ-CLD-102";
    task.detailDescription =
      "Execute and validate `" + task.title + "` as part of the Contoso Engineering Azure Cloud Migration Phase 2 delivery track.\n\n" +
      "Ensure all security policies, automated verification checks, and rollback procedures are documented prior to marking this task complete.";
    task.detailCodeTitle = "";
    task.detailCodeLang = "";
    task.detailCode = "";

    var totalSub = Math.max(0, task.subtasksTotal || 0);
    var doneSub = Math.min(totalSub, Math.max(0, task.subtasksDone || 0));
    var builtSubs = [];
    if (totalSub > 0) {
      for (var i = 0; i < totalSub; i++) {
        builtSubs.push({
          id: "st-" + (i + 1),
          text: "Acceptance criterion #" + (i + 1) + " for " + task.id,
          assigneeId: task.assigneeId || "AR",
          done: i < doneSub
        });
      }
    } else {
      builtSubs.push({
        id: "st-1",
        text: "Complete implementation & peer verification for " + task.id,
        assigneeId: task.assigneeId || "AR",
        done: task.status === "done"
      });
    }
    task.detailSubtasks = builtSubs;
    task.subtasksTotal = builtSubs.length;
    task.subtasksDone = builtSubs.filter(function (s) { return s.done; }).length;

    task.detailComments = [];
    var cTarget = Math.max(0, task.commentsCount || 0);
    if (cTarget > 0) {
      for (var cIdx = 0; cIdx < cTarget; cIdx++) {
        var authId = cIdx % 2 === 0 ? (task.assigneeId || "SC") : "AR";
        task.detailComments.push({
          id: "c-" + (cIdx + 1),
          authorId: authId,
          time: cIdx === cTarget - 1 ? "Today" : (cTarget - cIdx) + " hours ago",
          text: cIdx === cTarget - 1
            ? "Synced latest status for " + task.id + " across the migration workspace."
            : "Verified milestone checkpoint #" + (cIdx + 1) + " for " + task.title + "."
        });
      }
    }

    task.estimatedHours = task.estimatedHours || 16;
    task.secondaryAssignees = task.secondaryAssignees || [];
    task.reporterId = task.reporterId || "AR";
    task.detailTags = task.tags && task.tags.length ? task.tags.slice() : ["Migration"];
    task.detailStartLabel = formatShortDate(task.startDate || "2025-10-14") + ", 09:30 UTC";
    task.detailCreatedLabel = formatShortDate(task.startDate || "2025-10-14") + ", 09:30 UTC";
    task.detailDueIso = task.endDate || "2025-10-25";
    task.updatedMeta = "Updated recently by " + (TEAM_MEMBERS[task.assigneeId] || "Alex Rivera");
    return task;
  }

  function syncTaskFromSubtasks(task) {
    if (!Array.isArray(task.detailSubtasks)) return;
    task.subtasksTotal = task.detailSubtasks.length;
    task.subtasksDone = task.detailSubtasks.filter(function (s) { return s.done; }).length;
    if (task.subtasksTotal > 0) {
      task.subtasksLabel =
        task.subtasksDone +
        "/" +
        task.subtasksTotal +
        (task.status === "in-review" && task.subtasksDone === task.subtasksTotal ? " subtasks ready" : " subtasks");
      task.ganttProgress = Math.round((task.subtasksDone / task.subtasksTotal) * 100);
      if (task.status === "done") task.ganttProgress = 100;
    } else {
      task.subtasksLabel = "";
      task.ganttProgress = task.status === "done" ? 100 : 0;
    }
  }

  function formatDescriptionHtml(rawText) {
    var paragraphs = String(rawText || "").split(/\n\s*\n/);
    return paragraphs
      .filter(function (p) { return p.trim(); })
      .map(function (para) {
        var escaped = escapeHtml(para.trim());
        // Render backtick inline code
        escaped = escaped.replace(/`([^`]+)`/g, '<code class="tf-inline-code">$1</code>');
        // Render **bold** and *italic*
        escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        escaped = escaped.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        escaped = escaped.replace(/\n/g, "<br />");
        return "<p>" + escaped + "</p>";
      })
      .join("");
  }

  function formatFullDateWithYear(iso) {
    var d = parseIso(iso);
    return SHORT_MONTHS[d.getUTCMonth()] + " " + String(d.getUTCDate()).padStart(2, "0") + ", " + d.getUTCFullYear();
  }

  function openTaskDetail(taskId) {
    var task = state.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return;

    var pageKind = getCurrentPageKind();
    if (pageKind !== "task-details") {
      var fromTab = pageKind === "gantt" ? "gantt" : "kanban";
      state.activeDetailTaskId = taskId;
      saveState();
      window.location.href = getPageUrl(
        "task-details.html",
        "id=" + encodeURIComponent(taskId) + "&from=" + encodeURIComponent(fromTab)
      );
      return;
    }

    ensureTaskDetails(task);
    state.activeDetailTaskId = taskId;
    detailUi.editingDesc = false;
    detailUi.addingSubtask = false;
    detailUi.showEarlierComments = false;
    detailUi.addingTag = false;
    detailUi.addingAssignee = false;

    saveState();
    renderTaskDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeTaskDetail() {
    state.activeDetailTaskId = null;
    saveState();
    var params = getUrlParams();
    var from = params ? params.get("from") : null;
    var targetFile = from === "gantt" ? "gantt.html" : "kanban.html";
    window.location.href = getPageUrl(targetFile);
  }

  function renderTaskDetail() {
    var detailPage = document.getElementById("page-task-detail");
    if (!detailPage || !state.activeDetailTaskId) return;

    var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
    if (!task) {
      closeTaskDetail();
      return;
    }
    ensureTaskDetails(task);

    var subs = task.detailSubtasks || [];
    var subDone = subs.filter(function (s) { return s.done; }).length;
    var subTotal = subs.length;
    var subPct = subTotal > 0 ? Math.round((subDone / subTotal) * 100) : 0;

    var categoriesHtml = (task.detailCategories || [])
      .map(function (cat, idx) {
        return '<span class="tf-detail-cat-chip' + (idx === 0 ? " is-primary" : "") + '">' + escapeHtml(cat) + "</span>";
      })
      .join("");

    var descSectionHtml = detailUi.editingDesc
      ? '<div class="tf-detail-desc-edit">' +
        '<textarea id="detail-desc-textarea" class="tf-detail-textarea">' + escapeHtml(task.detailDescription || "") + "</textarea>" +
        '<div style="display:flex;gap:8px;justify-content:flex-end;">' +
        '<button type="button" class="tf-btn-ghost tf-btn-sm" id="detail-desc-cancel">Cancel</button>' +
        '<button type="button" class="tf-btn-primary tf-btn-sm" id="detail-desc-save">Save Description</button>' +
        "</div>" +
        "</div>"
      : '<div class="tf-detail-desc-body" id="detail-desc-view" title="Click to edit description">' +
        formatDescriptionHtml(task.detailDescription) +
        "</div>";

    var codeHtml = task.detailCode
      ? '<div class="tf-detail-code-card">' +
        '<div class="tf-detail-code-head">' +
        '<span class="tf-detail-code-head-left">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>' +
        "<span>" + escapeHtml(task.detailCodeTitle || "CODE SNIPPET") + "</span>" +
        "</span>" +
        '<span class="tf-detail-code-head-right">' +
        "<span>" + escapeHtml(task.detailCodeLang || "CODE") + "</span>" +
        '<button type="button" class="tf-link-btn" id="detail-copy-code">Copy</button>' +
        "</span>" +
        "</div>" +
        '<pre class="tf-detail-code-pre">' + escapeHtml(task.detailCode) + "</pre>" +
        "</div>"
      : "";

    var subtasksHtml = subs
      .map(function (st) {
        var statusTag = st.done ? escapeHtml(st.assigneeId + " · Done") : escapeHtml(st.assigneeId + " · Pending");
        return (
          '<div class="tf-detail-sub-item' + (st.done ? " is-done" : "") + '" data-detail-sub-toggle="' + escapeHtml(st.id) + '" role="checkbox" aria-checked="' + (st.done ? "true" : "false") + '" tabindex="0">' +
          '<div class="tf-detail-sub-left">' +
          '<span class="tf-detail-sub-box" aria-hidden="true">' +
          '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
          "</span>" +
          '<span class="tf-detail-sub-text">' + escapeHtml(st.text) + "</span>" +
          "</div>" +
          '<span class="tf-detail-sub-pill' + (st.done ? "" : " is-pending") + '">' + statusTag + "</span>" +
          "</div>"
        );
      })
      .join("");

    var addSubHtml = detailUi.addingSubtask
      ? '<form class="tf-detail-add-sub-form" id="detail-add-sub-form">' +
        '<input type="text" class="tf-input" id="detail-new-sub-text" placeholder="Enter acceptance criterion or subtask..." required />' +
        '<select class="tf-select-sm" id="detail-new-sub-assignee" style="max-width:74px;">' +
        '<option value="SC">SC</option><option value="AR">AR</option><option value="MV">MV</option><option value="ER">ER</option><option value="DK">DK</option>' +
        "</select>" +
        '<button type="submit" class="tf-btn-primary tf-btn-sm">Add</button>' +
        '<button type="button" class="tf-btn-ghost tf-btn-sm" id="detail-cancel-sub">Cancel</button>' +
        "</form>"
      : '<button type="button" class="tf-detail-add-sub-btn" id="detail-open-add-sub">+ Add subtask...</button>';

    var allComments = task.detailComments || [];
    var hiddenCount = !detailUi.showEarlierComments && allComments.length > 2 ? allComments.length - 2 : 0;
    var visibleComments = hiddenCount > 0 ? allComments.slice(hiddenCount) : allComments;

    var earlierBtnHtml =
      hiddenCount > 0
        ? '<button type="button" class="tf-detail-earlier-btn" id="detail-show-earlier">View ' + hiddenCount + " earlier comments</button>"
        : "";

    var commentsHtml = visibleComments
      .map(function (cm) {
        var name = TEAM_MEMBERS[cm.authorId] || cm.authorId;
        var role = (MEMBER_TITLES[cm.authorId] && MEMBER_TITLES[cm.authorId].role) || "Team Member";
        return (
          '<article class="tf-detail-comment-card">' +
          '<span class="tf-card-avatar is-' + cm.authorId.toLowerCase() + '">' + escapeHtml(cm.authorId) + "</span>" +
          '<div class="tf-detail-comment-body-wrap">' +
          '<div class="tf-detail-comment-head">' +
          '<div><span class="tf-detail-comment-author">' + escapeHtml(name) + '</span><span class="tf-detail-comment-role">' + escapeHtml(role) + "</span></div>" +
          '<span class="tf-detail-comment-time">' + escapeHtml(cm.time) + "</span>" +
          "</div>" +
          '<p class="tf-detail-comment-text">' + escapeHtml(cm.text) + "</p>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    // Right Rail Assignees
    var primaryId = task.assigneeId || "SC";
    var primaryInfo = MEMBER_TITLES[primaryId] || { sub: "Primary Assignee" };
    var assigneesListHtml =
      '<div class="tf-rail-assignee-card">' +
      '<div class="tf-rail-assignee-left">' +
      '<span class="tf-card-avatar is-' + primaryId.toLowerCase() + '">' + escapeHtml(primaryId) + "</span>" +
      '<div><div class="tf-rail-assignee-name">' + escapeHtml(TEAM_MEMBERS[primaryId] || primaryId) + '</div><div class="tf-rail-assignee-sub">' + escapeHtml(primaryInfo.sub) + "</div></div>" +
      "</div>" +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0066cc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>' +
      "</div>";

    (task.secondaryAssignees || []).forEach(function (secId) {
      if (secId === primaryId) return;
      var secInfo = MEMBER_TITLES[secId] || { secondarySub: "Secondary Assignee" };
      assigneesListHtml +=
        '<div class="tf-rail-assignee-card">' +
        '<div class="tf-rail-assignee-left">' +
        '<span class="tf-card-avatar is-' + secId.toLowerCase() + '">' + escapeHtml(secId) + "</span>" +
        '<div><div class="tf-rail-assignee-name">' + escapeHtml(TEAM_MEMBERS[secId] || secId) + '</div><div class="tf-rail-assignee-sub">' + escapeHtml(secInfo.secondarySub) + "</div></div>" +
        "</div>" +
        '<button type="button" class="tf-kb-col-icon-btn" data-detail-remove-sec="' + escapeHtml(secId) + '" title="Remove secondary assignee" aria-label="Remove secondary assignee">×</button>' +
        "</div>";
    });

    var addAssigneeHtml = detailUi.addingAssignee
      ? '<div style="display:flex;gap:6px;align-items:center;">' +
        '<select id="detail-assign-select" class="tf-select-sm">' +
        '<option value="SC">Sarah Chen (SC)</option><option value="MV">Marcus Vance (MV)</option><option value="ER">Elena Rostova (ER)</option><option value="AR">Alex Rivera (AR)</option><option value="DK">David Kim (DK)</option>' +
        "</select>" +
        '<button type="button" class="tf-btn-primary tf-btn-sm" id="detail-assign-primary">Set Primary</button>' +
        '<button type="button" class="tf-btn-ghost tf-btn-sm" id="detail-assign-sec">+ Secondary</button>' +
        "</div>"
      : "";

    var statusCls = task.status === "done" ? "is-status-done" : task.status === "in-progress" ? "is-status-progress" : "";
    var prioCls = task.priority === "Critical" ? "is-prio-critical" : task.priority === "High" ? "is-prio-high" : "";

    var railTagsHtml = (task.detailTags || [])
      .map(function (tg, idx) {
        return (
          '<span class="tf-rail-tag is-c' + (idx % 4) + '">' +
          "<span>" + escapeHtml(tg) + "</span>" +
          '<button type="button" class="tf-rail-tag-remove" data-detail-remove-tag="' + idx + '" aria-label="Remove tag">×</button>' +
          "</span>"
        );
      })
      .join("");

    var addTagHtml = detailUi.addingTag
      ? '<form id="detail-add-tag-form" style="display:flex;gap:6px;margin-top:4px;">' +
        '<input type="text" id="detail-new-tag-input" class="tf-input" placeholder="Tag name..." style="padding:5px 8px;" required />' +
        '<button type="submit" class="tf-btn-primary tf-btn-sm">Add</button>' +
        "</form>"
      : "";

    detailPage.innerHTML =
      // Sub-header
      '<div class="tf-detail-header">' +
      '<div class="tf-detail-header-left">' +
      '<nav class="tf-breadcrumbs" aria-label="Breadcrumb">' +
      '<button type="button" class="tf-crumb-btn" data-detail-close>Contoso Engineering</button>' +
      '<span class="tf-crumb-sep" aria-hidden="true">&gt;</span>' +
      '<button type="button" class="tf-crumb-btn" data-detail-close>Projects</button>' +
      '<span class="tf-crumb-sep" aria-hidden="true">&gt;</span>' +
      '<span class="tf-crumb-code">PRJ-CLD-102</span>' +
      "</nav>" +
      '<h1 class="tf-detail-head-title">' + escapeHtml(task.id + ": " + task.title) + "</h1>" +
      '<div class="tf-detail-sync-row">' +
      '<span class="tf-sync-dot" aria-hidden="true"></span>' +
      "<span>Live Sync Active · " + escapeHtml(task.updatedMeta || "Updated recently") + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="tf-detail-header-right">' +
      '<div class="tf-detail-head-actions">' +
      '<span class="tf-detail-id-pill">' + escapeHtml(task.id) + "</span>" +
      '<div class="tf-dropdown">' +
      '<button type="button" class="tf-square-btn" id="detail-more-btn" aria-label="Task options" aria-expanded="false">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><circle cx="19" cy="12" r="1.8"></circle></svg>' +
      "</button>" +
      '<div class="tf-dropdown-menu is-right" id="detail-more-menu" hidden>' +
      '<button type="button" class="tf-dropdown-opt" id="detail-edit-modal-btn">Edit in Quick Modal</button>' +
      '<button type="button" class="tf-dropdown-opt" id="detail-delete-btn" style="color:var(--tf-red);">Delete Task</button>' +
      "</div>" +
      "</div>" +
      '<button type="button" class="tf-square-btn" id="detail-close-btn" title="Close Task Details (Esc)" aria-label="Close Task Details">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
      "</button>" +
      "</div>" +
      '<div class="tf-detail-alloc tabular-nums">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' +
      '<span id="detail-alloc-label">' + (task.estimatedHours || 24) + "h allocation</span>" +
      "</div>" +
      "</div>" +
      "</div>" +
      // Body Grid
      '<div class="tf-detail-body">' +
      '<div class="tf-detail-main">' +
      "<div>" +
      '<div class="tf-detail-cats">' + categoriesHtml + "</div>" +
      '<h2 class="tf-detail-title">' + escapeHtml(task.title) + "</h2>" +
      '<p class="tf-detail-subtitle">' + escapeHtml(task.detailSubtitle || "") + "</p>" +
      "</div>" +
      // Description
      '<section class="tf-detail-section">' +
      '<div class="tf-detail-sec-head">' +
      '<h3 class="tf-detail-sec-title">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>' +
      "<span>Description</span>" +
      "</h3>" +
      '<div class="tf-detail-rte-bar" role="toolbar" aria-label="Description formatting">' +
      '<button type="button" class="tf-rte-btn" data-rte="bold" title="Bold"><strong>B</strong></button>' +
      '<button type="button" class="tf-rte-btn" data-rte="italic" title="Italic"><em>I</em></button>' +
      '<button type="button" class="tf-rte-btn" data-rte="code" title="Inline code">&lt;&gt;</button>' +
      '<button type="button" class="tf-rte-btn" data-rte="edit" title="Edit description">✎</button>' +
      "</div>" +
      "</div>" +
      descSectionHtml +
      codeHtml +
      "</section>" +
      // Subtasks & Acceptance Criteria
      '<section class="tf-detail-section">' +
      '<div class="tf-detail-sec-head">' +
      '<h3 class="tf-detail-sec-title">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>' +
      "<span>Subtasks &amp; Acceptance Criteria</span>" +
      "</h3>" +
      '<div class="tf-detail-sub-meta tabular-nums">' +
      "<span>" + subDone + " of " + subTotal + " completed (" + subPct + "%)</span>" +
      '<div class="tf-detail-sub-bar"><div class="tf-detail-sub-bar-fill" style="width:' + subPct + '%"></div></div>' +
      "</div>" +
      "</div>" +
      '<div class="tf-detail-sub-list">' + subtasksHtml + "</div>" +
      addSubHtml +
      "</section>" +
      // Comments
      '<section class="tf-detail-section">' +
      '<div class="tf-detail-sec-head">' +
      '<h3 class="tf-detail-sec-title">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>' +
      '<span class="tabular-nums">Comments (' + allComments.length + ")</span>" +
      "</h3>" +
      "</div>" +
      '<div class="tf-detail-comments-list">' +
      earlierBtnHtml +
      commentsHtml +
      "</div>" +
      '<form class="tf-detail-composer" id="detail-comment-form">' +
      '<textarea id="detail-comment-input" placeholder="Write a comment or mention team members with @..."></textarea>' +
      '<div class="tf-detail-composer-foot">' +
      '<div class="tf-detail-composer-icons">' +
      '<button type="button" class="tf-rte-btn" id="detail-mention-btn" title="Mention teammate">@</button>' +
      "</div>" +
      '<button type="submit" class="tf-btn-primary tf-btn-sm">Post Comment &gt;</button>' +
      "</div>" +
      "</form>" +
      "</section>" +
      "</div>" +
      // Right Metadata Rail
      '<aside class="tf-detail-rail" aria-label="Task metadata">' +
      '<div class="tf-rail-block">' +
      '<span class="tf-rail-label">WORKFLOW STATUS</span>' +
      '<div class="tf-rail-status-row">' +
      '<select id="detail-status-select" class="tf-rail-select ' + statusCls + '" aria-label="Workflow status">' +
      '<option value="todo"' + (task.status === "todo" ? " selected" : "") + ">To Do</option>" +
      '<option value="in-progress"' + (task.status === "in-progress" ? " selected" : "") + ">● In Progress</option>" +
      '<option value="in-review"' + (task.status === "in-review" ? " selected" : "") + ">In Review</option>" +
      '<option value="done"' + (task.status === "done" ? " selected" : "") + ">✓ Done</option>" +
      "</select>" +
      '<select id="detail-prio-select" class="tf-rail-select ' + prioCls + '" aria-label="Task priority">' +
      '<option value="Critical"' + (task.priority === "Critical" ? " selected" : "") + ">⚑ Critical (P1)</option>" +
      '<option value="High"' + (task.priority === "High" ? " selected" : "") + ">⚑ High (P2)</option>" +
      '<option value="Medium"' + (task.priority === "Medium" ? " selected" : "") + ">Medium (P3)</option>" +
      '<option value="Low"' + (task.priority === "Low" ? " selected" : "") + ">Low (P4)</option>" +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="tf-rail-block">' +
      '<div class="tf-rail-head">' +
      '<span class="tf-rail-label">ASSIGNEES</span>' +
      '<button type="button" class="tf-link-btn" id="detail-toggle-assign">+ Add Assignee</button>' +
      "</div>" +
      assigneesListHtml +
      addAssigneeHtml +
      '<div class="tf-rail-reporter">' +
      "<span>Reporter</span>" +
      '<span class="tf-rail-reporter-val"><span class="tf-card-avatar is-' + (task.reporterId || "AR").toLowerCase() + '" style="width:20px;height:20px;font-size:9px;">' + escapeHtml(task.reporterId || "AR") + "</span><span>" + escapeHtml(TEAM_MEMBERS[task.reporterId || "AR"]) + "</span></span>" +
      "</div>" +
      "</div>" +
      '<div class="tf-rail-block">' +
      '<span class="tf-rail-label">PLANNING &amp; ESTIMATION</span>' +
      '<div class="tf-rail-slider-row">' +
      "<span>Estimated Hours</span>" +
      '<span id="detail-hours-val" class="tabular-nums">' + (task.estimatedHours || 24) + "h</span>" +
      "</div>" +
      '<input type="range" id="detail-hours-range" class="tf-rail-range" min="2" max="60" step="2" value="' + (task.estimatedHours || 24) + '" aria-label="Estimated hours" />' +
      "</div>" +
      '<div class="tf-rail-block">' +
      '<span class="tf-rail-label">MILESTONES</span>' +
      '<div class="tf-rail-milestones">' +
      '<div class="tf-rail-ms-row">' +
      '<span class="tf-rail-ms-key">Due Date</span>' +
      '<input type="date" id="detail-due-input" class="tf-rail-date-input tabular-nums" value="' + escapeHtml(task.detailDueIso || task.endDate || "2025-10-25") + '" title="' + escapeHtml(formatFullDateWithYear(task.detailDueIso || task.endDate || "2025-10-25")) + '" />' +
      "</div>" +
      '<div class="tf-rail-ms-row">' +
      '<span class="tf-rail-ms-key">Start Date</span>' +
      '<span class="tf-rail-ms-val tabular-nums">' + escapeHtml(task.detailStartLabel || "Oct 14, 09:30 UTC") + "</span>" +
      "</div>" +
      '<div class="tf-rail-ms-row">' +
      '<span class="tf-rail-ms-key">Created</span>' +
      '<span class="tf-rail-ms-val tabular-nums">' + escapeHtml(task.detailCreatedLabel || "Oct 14, 09:30 UTC") + "</span>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="tf-rail-block">' +
      '<div class="tf-rail-head">' +
      '<span class="tf-rail-label">TAGS &amp; LABELS</span>' +
      '<button type="button" class="tf-link-btn" id="detail-toggle-add-tag">+ Add</button>' +
      "</div>" +
      '<div class="tf-rail-tags">' + railTagsHtml + "</div>" +
      addTagHtml +
      "</div>" +
      "</aside>" +
      "</div>";
  }

  function bindTaskDetailInteractions() {
    var detailPage = document.getElementById("page-task-detail");
    if (!detailPage) return;

    detailPage.addEventListener("click", function (e) {
      var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
      if (!task) return;

      if (e.target.closest("#detail-close-btn") || e.target.closest("[data-detail-close]")) {
        closeTaskDetail();
        return;
      }

      if (e.target.closest("#detail-more-btn")) {
        e.stopPropagation();
        var menu = document.getElementById("detail-more-menu");
        if (menu) {
          var willOpen = menu.hidden;
          closeAllPopovers(willOpen ? menu : null);
          menu.hidden = !willOpen;
        }
        return;
      }

      if (e.target.closest("#detail-edit-modal-btn")) {
        closeAllPopovers();
        openModal({ task: task });
        return;
      }

      if (e.target.closest("#detail-delete-btn")) {
        closeAllPopovers();
        var delId = task.id;
        state.tasks = state.tasks.filter(function (t) { return t.id !== delId; });
        saveState();
        closeTaskDetail();
        showToast("Deleted " + delId);
        return;
      }

      if (e.target.closest("#detail-copy-code") && task.detailCode) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(task.detailCode);
        }
        showToast("Terraform snippet copied to clipboard");
        return;
      }

      var rteBtn = e.target.closest("[data-rte]");
      if (rteBtn) {
        var action = rteBtn.getAttribute("data-rte");
        if (!detailUi.editingDesc) {
          detailUi.editingDesc = true;
          renderTaskDetail();
        }
        var ta = document.getElementById("detail-desc-textarea");
        if (ta) {
          ta.focus();
          if (action !== "edit") {
            var wrap = action === "bold" ? "**" : action === "italic" ? "*" : "`";
            var start = ta.selectionStart;
            var end = ta.selectionEnd;
            var selected = ta.value.slice(start, end) || "text";
            ta.value = ta.value.slice(0, start) + wrap + selected + wrap + ta.value.slice(end);
          }
        }
        return;
      }

      if (e.target.closest("#detail-desc-view")) {
        detailUi.editingDesc = true;
        renderTaskDetail();
        var editTa = document.getElementById("detail-desc-textarea");
        if (editTa) editTa.focus();
        return;
      }

      if (e.target.closest("#detail-desc-cancel")) {
        detailUi.editingDesc = false;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-desc-save")) {
        var taSave = document.getElementById("detail-desc-textarea");
        if (taSave) {
          task.detailDescription = taSave.value.trim() || task.detailDescription;
          task.updatedMeta = "Updated just now by Alex Rivera";
          detailUi.editingDesc = false;
          saveState();
          renderTaskDetail();
          showToast("Description updated");
        }
        return;
      }

      var subToggle = e.target.closest("[data-detail-sub-toggle]");
      if (subToggle) {
        var sid = subToggle.getAttribute("data-detail-sub-toggle");
        var subObj = (task.detailSubtasks || []).find(function (s) { return s.id === sid; });
        if (subObj) {
          subObj.done = !subObj.done;
          syncTaskFromSubtasks(task);
          task.updatedMeta = "Updated just now by Alex Rivera";
          saveState();
          renderTaskDetail();
        }
        return;
      }

      if (e.target.closest("#detail-open-add-sub")) {
        detailUi.addingSubtask = true;
        renderTaskDetail();
        var subInp = document.getElementById("detail-new-sub-text");
        if (subInp) subInp.focus();
        return;
      }

      if (e.target.closest("#detail-cancel-sub")) {
        detailUi.addingSubtask = false;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-show-earlier")) {
        detailUi.showEarlierComments = true;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-mention-btn")) {
        var cmInp = document.getElementById("detail-comment-input");
        if (cmInp) {
          cmInp.value += (cmInp.value && !cmInp.value.endsWith(" ") ? " " : "") + "@Sarah Chen ";
          cmInp.focus();
        }
        return;
      }

      if (e.target.closest("#detail-toggle-assign")) {
        detailUi.addingAssignee = !detailUi.addingAssignee;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-assign-primary")) {
        var sel = document.getElementById("detail-assign-select");
        if (sel) {
          task.assigneeId = sel.value;
          task.updatedMeta = "Updated just now by Alex Rivera";
          detailUi.addingAssignee = false;
          saveState();
          renderTaskDetail();
          showToast("Primary assignee updated");
        }
        return;
      }

      if (e.target.closest("#detail-assign-sec")) {
        var secSel = document.getElementById("detail-assign-select");
        if (secSel) {
          task.secondaryAssignees = task.secondaryAssignees || [];
          if (secSel.value !== task.assigneeId && task.secondaryAssignees.indexOf(secSel.value) === -1) {
            task.secondaryAssignees.push(secSel.value);
          }
          detailUi.addingAssignee = false;
          saveState();
          renderTaskDetail();
        }
        return;
      }

      var remSec = e.target.closest("[data-detail-remove-sec]");
      if (remSec) {
        var rId = remSec.getAttribute("data-detail-remove-sec");
        task.secondaryAssignees = (task.secondaryAssignees || []).filter(function (id) { return id !== rId; });
        saveState();
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-toggle-add-tag")) {
        detailUi.addingTag = !detailUi.addingTag;
        renderTaskDetail();
        var tInp = document.getElementById("detail-new-tag-input");
        if (tInp) tInp.focus();
        return;
      }

      var remTag = e.target.closest("[data-detail-remove-tag]");
      if (remTag) {
        var idx = parseInt(remTag.getAttribute("data-detail-remove-tag"), 10);
        if (!isNaN(idx) && task.detailTags) {
          task.detailTags.splice(idx, 1);
          task.tags = task.detailTags.slice(0, 2);
          saveState();
          renderTaskDetail();
        }
      }
    });

    detailPage.addEventListener("change", function (e) {
      var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
      if (!task) return;

      if (e.target.id === "detail-status-select") {
        task.status = e.target.value;
        if (task.status === "done") {
          task.overdue = false;
          task.ganttProgress = 100;
          task.ganttVisual = "done";
        } else if (task.status === "in-progress") {
          task.ganttVisual = "progress";
          syncTaskFromSubtasks(task);
        } else {
          task.ganttVisual = "planned";
        }
        task.updatedMeta = "Updated just now by Alex Rivera";
        saveState();
        renderTaskDetail();
        showToast("Status changed to " + task.status);
        return;
      }

      if (e.target.id === "detail-prio-select") {
        task.priority = e.target.value;
        task.updatedMeta = "Updated just now by Alex Rivera";
        saveState();
        renderTaskDetail();
        showToast("Priority set to " + task.priority);
        return;
      }

      if (e.target.id === "detail-due-input" && e.target.value) {
        task.detailDueIso = e.target.value;
        task.endDate = e.target.value;
        task.dueLabel = formatShortDate(e.target.value);
        task.updatedMeta = "Updated just now by Alex Rivera";
        saveState();
        renderTaskDetail();
        showToast("Due date updated");
      }
    });

    detailPage.addEventListener("input", function (e) {
      if (e.target.id === "detail-hours-range") {
        var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
        if (!task) return;
        task.estimatedHours = parseInt(e.target.value, 10) || 24;
        var valEl = document.getElementById("detail-hours-val");
        var allocEl = document.getElementById("detail-alloc-label");
        if (valEl) valEl.textContent = task.estimatedHours + "h";
        if (allocEl) allocEl.textContent = task.estimatedHours + "h allocation";
        saveState();
      }
    });

    detailPage.addEventListener("submit", function (e) {
      var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
      if (!task) return;

      if (e.target.id === "detail-add-sub-form") {
        e.preventDefault();
        var subText = document.getElementById("detail-new-sub-text").value.trim();
        var subAss = document.getElementById("detail-new-sub-assignee").value;
        if (!subText) return;
        task.detailSubtasks = task.detailSubtasks || [];
        task.detailSubtasks.push({
          id: "st-" + Date.now(),
          text: subText,
          assigneeId: subAss,
          done: false
        });
        syncTaskFromSubtasks(task);
        detailUi.addingSubtask = false;
        task.updatedMeta = "Updated just now by Alex Rivera";
        saveState();
        renderTaskDetail();
        return;
      }

      if (e.target.id === "detail-comment-form") {
        e.preventDefault();
        var cInp = document.getElementById("detail-comment-input");
        var cText = cInp ? cInp.value.trim() : "";
        if (!cText) return;
        task.detailComments = task.detailComments || [];
        task.detailComments.push({
          id: "c-" + Date.now(),
          authorId: "AR",
          time: "Just now",
          text: cText
        });
        task.commentsCount = task.detailComments.length;
        task.updatedMeta = "Updated just now by Alex Rivera";
        saveState();
        renderTaskDetail();
        showToast("Comment posted");
        return;
      }

      if (e.target.id === "detail-add-tag-form") {
        e.preventDefault();
        var tagInp = document.getElementById("detail-new-tag-input");
        var tg = tagInp ? tagInp.value.trim() : "";
        if (!tg) return;
        task.detailTags = task.detailTags || [];
        if (task.detailTags.indexOf(tg) === -1) task.detailTags.push(tg);
        task.tags = task.detailTags.slice(0, 2);
        detailUi.addingTag = false;
        saveState();
        renderTaskDetail();
      }
    });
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
        var modalEl = document.getElementById("kb-modal-backdrop");
        if (modalEl && !modalEl.hidden) {
          closeModal();
          return;
        }
        if (getCurrentPageKind() === "task-details") {
          closeTaskDetail();
          return;
        }
        if (getCurrentPageKind() === "gantt" && state.gantt.fullscreen) {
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
    bindAnalyticsInteractions();
    bindTaskDetailInteractions();
    bindModal();
    bindGlobalDismiss();
  }

  window.TaskFlowApp = {
    getState: function () {
      return state;
    },
    switchTab: switchTab,
    switchPage: switchPage,
    openTaskDetail: openTaskDetail,
    closeTaskDetail: closeTaskDetail,
    renderAll: renderAll,
    renderGantt: renderGantt,
    renderAnalytics: renderAnalytics
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
