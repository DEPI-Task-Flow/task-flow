(function () {
  "use strict";

  var STORAGE_KEY = "taskflow_kanban_panel2_v1";

  var COLUMNS = [
    { id: "todo", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "in-review", title: "In Review" },
    { id: "done", title: "Done" }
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
        assigneeId: "AR"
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
        assigneeId: "SC"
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
        assigneeId: "MV"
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
        assigneeId: "ER"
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
        assigneeId: "SC"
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
        assigneeId: "AR"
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
        assigneeId: "MV"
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
        assigneeId: "ER"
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
        assigneeId: "SC"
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
        assigneeId: "AR"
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
        assigneeId: "MV"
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
        assigneeId: "ER"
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
        assigneeId: "SC"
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
        assigneeId: "AR"
      }
    ];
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
      tasks: createDefaultTasks()
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tasks)) return createDefaultState();
      return parsed;
    } catch (_err) {
      return createDefaultState();
    }
  }

  var state = loadState();
  var draggedTaskId = null;
  var quickAddColId = null;
  var toastTimer = null;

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

  /* Navigation & Tabs */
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
    saveState();
  }

  /* Filtering */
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

  /* Rendering */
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
        task.subtasksDone + "/" + task.subtasksTotal + (isDone || task.status === "in-review" && task.subtasksDone === task.subtasksTotal ? " subtasks ready" : " subtasks");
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

  function renderAll() {
    switchPage(state.activePage);
    switchTab(state.activeTab);
    renderFiltersUI();
    renderBoard();
  }

  /* Modal Helpers */
  function openModal(opts) {
    var backdrop = document.getElementById("kb-modal-backdrop");
    var titleEl = document.getElementById("kb-modal-title");
    var idInput = document.getElementById("kb-form-task-id");
    var nameInput = document.getElementById("kb-form-title");
    var statusSelect = document.getElementById("kb-form-status");
    var prioSelect = document.getElementById("kb-form-priority");
    var assSelect = document.getElementById("kb-form-assignee");
    var dueInput = document.getElementById("kb-form-due");
    var tagsInput = document.getElementById("kb-form-tags");
    var subDoneInput = document.getElementById("kb-form-subdone");
    var subTotalInput = document.getElementById("kb-form-subtotal");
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
      dueInput.value = t.dueLabel || "";
      tagsInput.value = t.tags.join(", ");
      subDoneInput.value = String(t.subtasksDone || 0);
      subTotalInput.value = String(t.subtasksTotal || 0);
      deleteBtn.hidden = false;
      submitBtn.textContent = "Save Changes";
    } else {
      titleEl.textContent = "Add Task";
      idInput.value = "";
      nameInput.value = "";
      statusSelect.value = (opts && opts.status) || "todo";
      prioSelect.value = "Medium";
      assSelect.value = "AR";
      dueInput.value = "Oct 29";
      tagsInput.value = "";
      subDoneInput.value = "0";
      subTotalInput.value = "0";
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

  /* Event Bindings */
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
        state = createDefaultState();
        quickAddColId = null;
        saveState();
        renderAll();
        closeAllPopovers();
        showToast("Reset Kanban board to default state");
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
        assigneeId: assignee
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
        var dueLabel = document.getElementById("kb-form-due").value.trim() || "Oct 29";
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

        if (existingId) {
          var task = state.tasks.find(function (t) {
            return t.id === existingId;
          });
          if (task) {
            task.title = title;
            task.status = status;
            task.priority = priority;
            task.assigneeId = assigneeId;
            task.dueLabel = dueLabel;
            task.overdue = dueLabel.toLowerCase() === "yesterday" && status !== "done";
            task.tags = tags;
            task.subtasksDone = subDone;
            task.subtasksTotal = subTotal;
            task.subtasksLabel = subLabel;
            task.showProgressBar = subTotal > 0 && status === "in-progress";
          }
          showToast("Updated " + existingId);
        } else {
          var newId = nextTaskId();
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
            assigneeId: assigneeId
          });
          showToast("Created " + newId);
        }

        saveState();
        closeModal();
        renderBoard();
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
      }
    });
  }

  function init() {
    renderAll();
    bindShell();
    bindFiltersAndActions();
    bindBoardInteractions();
    bindModal();
    bindGlobalDismiss();
  }

  window.TaskFlowApp = {
    getState: function () {
      return state;
    },
    switchTab: switchTab,
    switchPage: switchPage,
    renderAll: renderAll
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
