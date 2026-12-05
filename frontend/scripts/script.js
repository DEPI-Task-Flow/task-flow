/* ==========================================================================
   TaskFlow Precision — Shared Core Script (State, Routing, Shell, Modal)
   ========================================================================== */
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

  /* ========================================================================
     UTC Date Helpers
     ======================================================================== */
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

  function formatFullDateWithYear(iso) {
    var d = parseIso(iso);
    return SHORT_MONTHS[d.getUTCMonth()] + " " + String(d.getUTCDate()).padStart(2, "0") + ", " + d.getUTCFullYear();
  }

  function formatRangeHeader(startIso, endIso) {
    var s = parseIso(startIso);
    var e = parseIso(endIso);
    var sStr = SHORT_MONTHS[s.getUTCMonth()] + " " + String(s.getUTCDate()).padStart(2, "0");
    var eStr = SHORT_MONTHS[e.getUTCMonth()] + " " + String(e.getUTCDate()).padStart(2, "0");
    return sStr + " \u2013 " + eStr + ", " + e.getUTCFullYear();
  }

  /* ========================================================================
     Seed Data & Persistence
     ======================================================================== */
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
      mobileMode: "split",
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

      parsed.gantt = parsed.gantt ? Object.assign(createDefaultGanttState(), parsed.gantt) : createDefaultGanttState();
      if (!parsed.analytics) parsed.analytics = { mode: "cumulative" };
      if (parsed.activeDetailTaskId === undefined) parsed.activeDetailTaskId = null;
      if (!parsed.filters) parsed.filters = fallback.filters;
      return parsed;
    } catch (_err) {
      return fallback;
    }
  }

  var state = loadState();
  var toastTimer = null;
  var renderers = {};
  var escapeHandlers = [];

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

  function showTooltip(html, clientX, clientY) {
    var tt = document.getElementById("gantt-tooltip");
    if (!tt) return;
    tt.innerHTML = html;
    tt.hidden = false;
    var x = Math.min(window.innerWidth - 295, clientX + 14);
    var y = Math.min(window.innerHeight - 110, clientY + 14);
    tt.style.left = Math.max(8, x) + "px";
    tt.style.top = Math.max(8, y) + "px";
  }

  function hideTooltip() {
    var tt = document.getElementById("gantt-tooltip");
    if (tt) tt.hidden = true;
  }

  function closeAllPopovers(exceptEl) {
    var popovers = document.querySelectorAll(".popover-tf, .dropdown-tf__menu");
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

  /* ========================================================================
     Multi-Page Routing & Renderer Registry
     ======================================================================== */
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
    state.activeDetailTaskId = taskId;
    saveState();
    renderCurrentPage();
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

  function registerRenderer(pageKind, fn) {
    renderers[pageKind] = fn;
  }

  function registerEscapeHandler(fn) {
    escapeHandlers.push(fn);
  }

  function renderHeaderIndicators() {
    var notifDot = document.getElementById("notif-dot");
    if (notifDot) {
      notifDot.hidden = !!state.notificationsRead;
    }
  }

  function renderCurrentPage() {
    var pageKind = getCurrentPageKind();
    renderHeaderIndicators();

    if (pageKind === "notifications" && !state.notificationsRead) {
      state.notificationsRead = true;
      saveState();
      renderHeaderIndicators();
    }

    if (typeof renderers[pageKind] === "function") {
      renderers[pageKind]();
    }
  }

  /* ========================================================================
     Shared Add / Edit Task Modal
     ======================================================================== */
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
          renderCurrentPage();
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
        renderCurrentPage();
      });
    }
  }

  /* ========================================================================
     Shared Header Shell & Global Dismiss
     ======================================================================== */
  function bindShell() {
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
        state = createDefaultState();
        saveState();
        renderCurrentPage();
        closeAllPopovers();
        showToast("Reset workspace to default demo data");
      });
    }

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".popover-tf, .dropdown-tf, .popover-tf-anchor")) {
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
        for (var i = 0; i < escapeHandlers.length; i++) {
          if (escapeHandlers[i]() === true) return;
        }
      }
    });
  }

  function initCore() {
    bindShell();
    bindModal();
    renderCurrentPage();
  }

  window.TaskFlowCore = {
    TODAY_ISO: TODAY_ISO,
    COLUMNS: COLUMNS,
    PHASES: PHASES,
    DEFAULT_MILESTONES: DEFAULT_MILESTONES,
    TEAM_MEMBERS: TEAM_MEMBERS,
    ANALYTICS_MEMBERS: ANALYTICS_MEMBERS,
    ANALYTICS_ARCHIVE_BASE: ANALYTICS_ARCHIVE_BASE,
    PRIORITY_RANK: PRIORITY_RANK,
    SHORT_MONTHS: SHORT_MONTHS,
    FULL_MONTHS: FULL_MONTHS,
    SHORT_DAYS: SHORT_DAYS,
    parseIso: parseIso,
    toIso: toIso,
    addDaysIso: addDaysIso,
    diffDaysIso: diffDaysIso,
    formatShortDate: formatShortDate,
    formatFullDateWithYear: formatFullDateWithYear,
    formatRangeHeader: formatRangeHeader,
    getState: function () { return state; },
    saveState: saveState,
    escapeHtml: escapeHtml,
    showToast: showToast,
    showTooltip: showTooltip,
    hideTooltip: hideTooltip,
    closeAllPopovers: closeAllPopovers,
    nextTaskId: nextTaskId,
    getCurrentPageKind: getCurrentPageKind,
    getUrlParams: getUrlParams,
    openTaskDetail: openTaskDetail,
    closeTaskDetail: closeTaskDetail,
    openModal: openModal,
    closeModal: closeModal,
    registerRenderer: registerRenderer,
    registerEscapeHandler: registerEscapeHandler,
    renderCurrentPage: renderCurrentPage
  };

  window.TaskFlowApp = {
    getState: function () { return state; },
    openTaskDetail: openTaskDetail,
    closeTaskDetail: closeTaskDetail,
    renderAll: renderCurrentPage
  };

  if (document.readyState === "complete") {
    initCore();
  } else {
    document.addEventListener("DOMContentLoaded", initCore);
  }
})();
