/* ==========================================================================
   Kanban Board Page Logic (Image 2) — TaskFlow Precision
   ========================================================================== */
(function () {
  "use strict";

  var Core = window.TaskFlowCore;
  if (!Core) return;

  var draggedTaskId = null;
  var quickAddColId = null;

  /* ========================================================================
     Filter Helpers
     ======================================================================== */
  function hasActiveFilters() {
    var f = Core.getState().filters;
    return !!(f.search.trim() || f.priority !== "All" || f.assignee !== "All" || f.onlyMine);
  }

  function matchesFilter(task) {
    var f = Core.getState().filters;
    if (f.priority !== "All" && task.priority !== f.priority) return false;
    if (f.onlyMine && task.assigneeId !== "AR") return false;
    if (f.assignee !== "All" && task.assigneeId !== f.assignee) return false;

    var q = f.search.trim().toLowerCase();
    if (q) {
      var ownerName = (Core.TEAM_MEMBERS[task.assigneeId] || "").toLowerCase();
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
    var state = Core.getState();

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
          : Core.TEAM_MEMBERS[state.filters.assignee] || state.filters.assignee;
    }

    var onlyMineBtn = document.getElementById("kb-only-mine");
    if (onlyMineBtn) {
      onlyMineBtn.classList.toggle("tf-filter-btn--active", !!state.filters.onlyMine);
      onlyMineBtn.setAttribute("aria-pressed", state.filters.onlyMine ? "true" : "false");
    }

    var clearBtn = document.getElementById("kb-clear-filters");
    if (clearBtn) {
      clearBtn.hidden = !hasActiveFilters();
    }
  }

  /* ========================================================================
     Card & Board Rendering
     ======================================================================== */
  function renderCard(task) {
    var prioClass = "priority-badge--" + task.priority.toLowerCase();
    var avatarClass = "avatar-chip--" + task.assigneeId.toLowerCase();
    var isDone = task.status === "done";

    var tagsHtml = task.tags.length
      ? '<div class="task-card__tags">' +
        task.tags
          .map(function (tag) {
            return '<span class="task-card__tag">' + Core.escapeHtml(tag) + "</span>";
          })
          .join("") +
        "</div>"
      : "";

    var progressHtml = "";
    if (task.showProgressBar && task.subtasksTotal > 0) {
      var pct = Math.round((task.subtasksDone / task.subtasksTotal) * 100);
      progressHtml =
        '<div class="task-card__progress" aria-hidden="true">' +
        '<div class="task-card__progress-fill" style="width:' +
        pct +
        '%"></div>' +
        "</div>";
    }

    var subtasksHtml = "";
    if (task.subtasksTotal > 0) {
      var subText =
        task.subtasksLabel ||
        task.subtasksDone +
          "/" +
          task.subtasksTotal +
          (isDone || (task.status === "in-review" && task.subtasksDone === task.subtasksTotal)
            ? " subtasks ready"
            : " subtasks");
      subtasksHtml =
        '<div class="task-card__subtasks">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline points="9 11 12 14 22 4"></polyline>' +
        '<path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>' +
        "</svg>" +
        '<span class="tabular-nums">' +
        Core.escapeHtml(subText) +
        "</span>" +
        "</div>";
    }

    var dateHtml = "";
    if (isDone) {
      dateHtml =
        '<span class="task-card__stat task-card__stat--done">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>' +
        '<polyline points="22 4 12 14.01 9 11.01"></polyline>' +
        "</svg>" +
        "<span>" +
        Core.escapeHtml(task.dueLabel || "Completed") +
        "</span>" +
        "</span>";
    } else if (task.dueLabel) {
      dateHtml =
        '<span class="task-card__stat' +
        (task.overdue ? " task-card__stat--overdue" : "") +
        '">' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>' +
        '<line x1="16" y1="2" x2="16" y2="6"></line>' +
        '<line x1="8" y1="2" x2="8" y2="6"></line>' +
        '<line x1="3" y1="10" x2="21" y2="10"></line>' +
        "</svg>" +
        "<span>" +
        Core.escapeHtml(task.dueLabel) +
        "</span>" +
        "</span>";
    }

    var commentsHtml =
      task.commentsCount > 0
        ? '<span class="task-card__stat tabular-nums">' +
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
        ? '<span class="task-card__stat tabular-nums">' +
          '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path>' +
          "</svg>" +
          "<span>" +
          task.attachmentsCount +
          "</span>" +
          "</span>"
        : "";

    return (
      '<article class="task-card" draggable="true" data-task-id="' +
      Core.escapeHtml(task.id) +
      '" tabindex="0" aria-label="' +
      Core.escapeHtml(task.id + ": " + task.title) +
      '">' +
      '<div class="task-card__top">' +
      '<span class="task-card__id">' +
      Core.escapeHtml(task.id) +
      "</span>" +
      '<span class="priority-badge ' +
      prioClass +
      '">' +
      Core.escapeHtml(task.priority) +
      "</span>" +
      "</div>" +
      '<h3 class="task-card__title">' +
      Core.escapeHtml(task.title) +
      "</h3>" +
      tagsHtml +
      progressHtml +
      subtasksHtml +
      '<div class="task-card__footer">' +
      '<div class="task-card__meta-left">' +
      dateHtml +
      commentsHtml +
      attachHtml +
      "</div>" +
      '<span class="avatar-chip ' +
      avatarClass +
      '" title="' +
      Core.escapeHtml(Core.TEAM_MEMBERS[task.assigneeId] || task.assigneeId) +
      '">' +
      Core.escapeHtml(task.assigneeId) +
      "</span>" +
      "</div>" +
      "</article>"
    );
  }

  function renderBoard() {
    var boardEl = document.getElementById("kb-board");
    if (!boardEl) return;

    renderFiltersUI();
    var state = Core.getState();
    var totalVisible = 0;

    boardEl.innerHTML = Core.COLUMNS.map(function (col) {
      var colTasks = state.tasks.filter(function (t) {
        return t.status === col.id && matchesFilter(t);
      });
      totalVisible += colTasks.length;

      var cardsHtml = colTasks.length
        ? colTasks.map(renderCard).join("")
        : '<div class="kanban-column__empty">No matching tasks</div>';

      var footerHtml =
        quickAddColId === col.id
          ? '<form class="kanban-quick-form" data-quick-form="' +
            col.id +
            '">' +
            '<input type="text" class="tf-input" name="title" placeholder="Task title..." required />' +
            '<div class="kanban-quick-form__row">' +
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
            '<div class="kanban-quick-form__row">' +
            '<button type="submit" class="btn-tf btn-tf--primary btn-tf--sm">Add</button>' +
            '<button type="button" class="btn-tf btn-tf--ghost btn-tf--sm" data-cancel-quick>Cancel</button>' +
            "</div>" +
            "</form>"
          : '<button type="button" class="kanban-column__add-btn" data-quick-add="' +
            col.id +
            '">+ Add card</button>';

      return (
        '<section class="kanban-column" data-col-id="' +
        col.id +
        '" aria-label="' +
        Core.escapeHtml(col.title) +
        ' column">' +
        '<header class="kanban-column__head">' +
        '<div class="kanban-column__title-wrap">' +
        '<h2 class="kanban-column__title">' +
        Core.escapeHtml(col.title) +
        "</h2>" +
        '<span class="kanban-column__count tabular-nums">' +
        colTasks.length +
        "</span>" +
        "</div>" +
        '<div class="kanban-column__actions">' +
        '<button type="button" class="kanban-column__icon-btn" data-col-add="' +
        col.id +
        '" title="Add task to ' +
        Core.escapeHtml(col.title) +
        '" aria-label="Add task to ' +
        Core.escapeHtml(col.title) +
        '">+</button>' +
        '<div class="dropdown-tf">' +
        '<button type="button" class="kanban-column__icon-btn" data-col-menu-btn="' +
        col.id +
        '" aria-label="Column options" aria-expanded="false">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<circle cx="5" cy="12" r="1.8"></circle>' +
        '<circle cx="12" cy="12" r="1.8"></circle>' +
        '<circle cx="19" cy="12" r="1.8"></circle>' +
        "</svg>" +
        "</button>" +
        '<div class="dropdown-tf__menu dropdown-tf__menu--right" data-col-menu="' +
        col.id +
        '" hidden>' +
        '<button type="button" class="dropdown-tf__option" data-sort-col="' +
        col.id +
        '" data-sort-by="priority">Sort by Priority</button>' +
        '<button type="button" class="dropdown-tf__option" data-sort-col="' +
        col.id +
        '" data-sort-by="id">Sort by ID</button>' +
        '<button type="button" class="dropdown-tf__option" data-quick-add="' +
        col.id +
        '">+ Quick Add Card</button>' +
        "</div>" +
        "</div>" +
        "</div>" +
        "</header>" +
        '<div class="kanban-column__cards" data-drop-col="' +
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

  /* ========================================================================
     Filter & Board Event Bindings
     ======================================================================== */
  function bindFiltersAndActions() {
    var searchInput = document.getElementById("kb-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        Core.getState().filters.search = searchInput.value;
        renderBoard();
        Core.saveState();
      });
    }

    var prioDrop = document.getElementById("kb-filter-priority");
    if (prioDrop) {
      var pTrigger = prioDrop.querySelector(".tf-filter-btn");
      var pMenu = prioDrop.querySelector(".dropdown-tf__menu");
      pTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = pMenu.hidden;
        Core.closeAllPopovers(willOpen ? pMenu : null);
        pMenu.hidden = !willOpen;
        pTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      pMenu.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-filter-priority]");
        if (!opt) return;
        Core.getState().filters.priority = opt.getAttribute("data-filter-priority");
        Core.closeAllPopovers();
        renderBoard();
        Core.saveState();
      });
    }

    var assDrop = document.getElementById("kb-filter-assignee");
    if (assDrop) {
      var aTrigger = assDrop.querySelector(".tf-filter-btn");
      var aMenu = assDrop.querySelector(".dropdown-tf__menu");
      aTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = aMenu.hidden;
        Core.closeAllPopovers(willOpen ? aMenu : null);
        aMenu.hidden = !willOpen;
        aTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      aMenu.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-filter-assignee]");
        if (!opt) return;
        var st = Core.getState();
        st.filters.assignee = opt.getAttribute("data-filter-assignee");
        if (st.filters.assignee !== "All") {
          st.filters.onlyMine = false;
        }
        Core.closeAllPopovers();
        renderBoard();
        Core.saveState();
      });
    }

    var onlyMineBtn = document.getElementById("kb-only-mine");
    if (onlyMineBtn) {
      onlyMineBtn.addEventListener("click", function () {
        var st = Core.getState();
        st.filters.onlyMine = !st.filters.onlyMine;
        if (st.filters.onlyMine) {
          st.filters.assignee = "All";
        }
        renderBoard();
        Core.saveState();
      });
    }

    var clearBtn = document.getElementById("kb-clear-filters");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        Core.getState().filters = { search: "", priority: "All", assignee: "All", onlyMine: false };
        renderBoard();
        Core.saveState();
      });
    }

    var addTaskBtn = document.getElementById("kb-add-task-btn");
    if (addTaskBtn) {
      addTaskBtn.addEventListener("click", function () {
        Core.openModal({ status: "todo" });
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
        Core.closeAllPopovers();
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
        Core.openModal({ status: colAddBtn.getAttribute("data-col-add") });
        return;
      }

      var colMenuBtn = e.target.closest("[data-col-menu-btn]");
      if (colMenuBtn) {
        e.stopPropagation();
        var colId = colMenuBtn.getAttribute("data-col-menu-btn");
        var menu = boardEl.querySelector('[data-col-menu="' + colId + '"]');
        if (menu) {
          var willOpen = menu.hidden;
          Core.closeAllPopovers(willOpen ? menu : null);
          menu.hidden = !willOpen;
          colMenuBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        }
        return;
      }

      var sortOpt = e.target.closest("[data-sort-col]");
      if (sortOpt) {
        var state = Core.getState();
        var sCol = sortOpt.getAttribute("data-sort-col");
        var sBy = sortOpt.getAttribute("data-sort-by");
        var colTasks = state.tasks.filter(function (t) { return t.status === sCol; });
        var otherTasks = state.tasks.filter(function (t) { return t.status !== sCol; });
        colTasks.sort(function (a, b) {
          if (sBy === "priority") {
            return (Core.PRIORITY_RANK[a.priority] || 9) - (Core.PRIORITY_RANK[b.priority] || 9);
          }
          return a.id.localeCompare(b.id);
        });
        state.tasks = otherTasks.concat(colTasks);
        Core.closeAllPopovers();
        Core.saveState();
        renderBoard();
        Core.showToast("Sorted column by " + sBy);
        return;
      }

      var card = e.target.closest(".task-card");
      if (card) {
        var taskId = card.getAttribute("data-task-id");
        if (taskId) Core.openTaskDetail(taskId);
      }
    });

    boardEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var card = e.target.closest(".task-card");
        if (card) {
          var taskId = card.getAttribute("data-task-id");
          if (taskId) Core.openTaskDetail(taskId);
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

      Core.getState().tasks.unshift({
        id: Core.nextTaskId(),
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
      Core.saveState();
      renderBoard();
      Core.showToast("Task added");
    });

    /* HTML5 Drag & Drop */
    boardEl.addEventListener("dragstart", function (e) {
      var card = e.target.closest(".task-card");
      if (!card) return;
      draggedTaskId = card.getAttribute("data-task-id");
      card.classList.add("task-card--dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", draggedTaskId);
      }
    });

    boardEl.addEventListener("dragend", function (e) {
      var card = e.target.closest(".task-card");
      if (card) card.classList.remove("task-card--dragging");
      draggedTaskId = null;
      var cols = boardEl.querySelectorAll(".kanban-column--drag-over");
      for (var i = 0; i < cols.length; i++) {
        cols[i].classList.remove("kanban-column--drag-over");
      }
    });

    boardEl.addEventListener("dragover", function (e) {
      var col = e.target.closest(".kanban-column");
      if (!col || !draggedTaskId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
      col.classList.add("kanban-column--drag-over");
    });

    boardEl.addEventListener("dragleave", function (e) {
      var col = e.target.closest(".kanban-column");
      if (!col) return;
      if (!col.contains(e.relatedTarget)) {
        col.classList.remove("kanban-column--drag-over");
      }
    });

    boardEl.addEventListener("drop", function (e) {
      var col = e.target.closest(".kanban-column");
      if (!col) return;
      e.preventDefault();
      col.classList.remove("kanban-column--drag-over");

      var taskId = draggedTaskId || (e.dataTransfer && e.dataTransfer.getData("text/plain"));
      if (!taskId) return;

      var state = Core.getState();
      var targetStatus = col.getAttribute("data-col-id");
      var idx = state.tasks.findIndex(function (t) { return t.id === taskId; });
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

      var targetCard = e.target.closest(".task-card");
      if (targetCard && targetCard.getAttribute("data-task-id") !== taskId) {
        state.tasks.splice(idx, 1);
        var targetIdx = state.tasks.findIndex(function (t) {
          return t.id === targetCard.getAttribute("data-task-id");
        });
        state.tasks.splice(targetIdx >= 0 ? targetIdx : state.tasks.length, 0, task);
      }

      Core.saveState();
      renderBoard();
    });
  }

  Core.registerRenderer("kanban", renderBoard);

  document.addEventListener("DOMContentLoaded", function () {
    bindFiltersAndActions();
    bindBoardInteractions();
  });
})();
