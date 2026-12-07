document.addEventListener("DOMContentLoaded", () => {
  // 1. Filter Auto-Submit & "Only My Tasks" Toggle
  const filterForm = document.getElementById("kanbanFilterForm");
  if (filterForm) {
    filterForm.querySelectorAll("[data-auto-submit]").forEach((select) => {
      select.addEventListener("change", () => {
        if (select.name === "assignee" && select.value !== "All") {
          const onlyMineInput = document.getElementById("onlyMineInput");
          if (onlyMineInput) onlyMineInput.value = "false";
        }
        filterForm.submit();
      });
    });

    const onlyMineToggle = document.getElementById("onlyMineToggle");
    const onlyMineInput = document.getElementById("onlyMineInput");
    if (onlyMineToggle && onlyMineInput) {
      onlyMineToggle.addEventListener("click", () => {
        const nextState = onlyMineInput.value !== "true";
        onlyMineInput.value = String(nextState);
        if (nextState) {
          const assigneeSelect = filterForm.querySelector('select[name="assignee"]');
          if (assigneeSelect) assigneeSelect.value = "All";
        }
        filterForm.submit();
      });
    }
  }

  // 2. Pre-select Column in "Add Task" Modal
  const createTaskModal = document.getElementById("createTaskModal");
  if (createTaskModal) {
    createTaskModal.addEventListener("show.bs.modal", (event) => {
      const trigger = event.relatedTarget;
      const colId = trigger?.getAttribute("data-column-id");
      const colSelect = document.getElementById("taskColumnInput");
      if (colId && colSelect) {
        colSelect.value = colId;
      }
    });
  }

  // 3. Inline Quick-Add Form Toggle
  document.querySelectorAll("[data-quick-add-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const colId = btn.getAttribute("data-quick-add-open");
      const col = btn.closest(".kanban-column");
      if (!col) return;

      const addBtn = col.querySelector(".kanban-column__add-btn");
      const form = col.querySelector(`[data-quick-add-form="${colId}"]`);
      if (addBtn) addBtn.classList.add("d-none");
      if (form) {
        form.classList.remove("d-none");
        form.querySelector('input[name="Title"]')?.focus();
      }
    });
  });

  document.querySelectorAll("[data-quick-add-cancel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const col = btn.closest(".kanban-column");
      if (!col) return;

      const form = btn.closest(".kanban-quick-form");
      const addBtn = col.querySelector(".kanban-column__add-btn");
      if (form) {
        form.reset();
        form.classList.add("d-none");
      }
      if (addBtn) addBtn.classList.remove("d-none");
    });
  });

  // 4. Real HTML5 Drag & Drop -> POST /Board/MoveTask
  const panel = document.querySelector(".kanban-panel");
  const board = document.getElementById("kanbanBoard");
  const canEdit = panel?.dataset.canEdit === "true";
  const moveUrl = panel?.dataset.moveUrl;
  const antiForgeryToken = document.querySelector('#kanbanAntiForgeryForm input[name="__RequestVerificationToken"]')?.value;

  if (!board || !canEdit || !moveUrl) return;

  let draggedCard = null;
  let originZone = null;

  const refreshColumnStates = () => {
    board.querySelectorAll(".kanban-column").forEach((col) => {
      const zone = col.querySelector("[data-dropzone]");
      const cards = zone.querySelectorAll(".task-card");
      const countBadge = col.querySelector("[data-column-count]");
      if (countBadge) countBadge.textContent = String(cards.length);

      const placeholder = zone.querySelector("[data-empty-placeholder]");
      if (cards.length === 0 && !placeholder) {
        const empty = document.createElement("div");
        empty.className = "kanban-column__empty text-center py-3 px-2";
        empty.setAttribute("data-empty-placeholder", "");
        empty.textContent = "No matching tasks";
        zone.appendChild(empty);
      } else if (cards.length > 0 && placeholder) {
        placeholder.remove();
      }
    });
  };

  board.addEventListener("dragstart", (e) => {
    const card = e.target.closest(".task-card");
    if (!card) return;
    draggedCard = card;
    originZone = card.closest("[data-dropzone]");
    card.classList.add("task-card--dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", card.dataset.taskId);
  });

  board.addEventListener("dragend", () => {
    if (draggedCard) draggedCard.classList.remove("task-card--dragging");
    board.querySelectorAll(".kanban-column--drag-over").forEach((col) => {
      col.classList.remove("kanban-column--drag-over");
    });
    draggedCard = null;
    originZone = null;
  });

  board.addEventListener("dragover", (e) => {
    const col = e.target.closest(".kanban-column");
    if (!col || !draggedCard) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    col.classList.add("kanban-column--drag-over");
  });

  board.addEventListener("dragleave", (e) => {
    const col = e.target.closest(".kanban-column");
    if (col && !col.contains(e.relatedTarget)) {
      col.classList.remove("kanban-column--drag-over");
    }
  });

  board.addEventListener("drop", async (e) => {
    const col = e.target.closest(".kanban-column");
    if (!col || !draggedCard) return;
    e.preventDefault();
    col.classList.remove("kanban-column--drag-over");

    const targetZone = col.querySelector("[data-dropzone]");
    const targetCard = e.target.closest(".task-card");

    if (targetCard && targetCard !== draggedCard) {
      targetZone.insertBefore(draggedCard, targetCard);
    } else {
      targetZone.appendChild(draggedCard);
    }

    refreshColumnStates();

    const orderedTaskIds = Array.from(targetZone.querySelectorAll(".task-card"))
      .map((c) => Number(c.dataset.taskId));

    try {
      const response = await fetch(moveUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "RequestVerificationToken": antiForgeryToken || ""
        },
        body: JSON.stringify({
          taskId: Number(draggedCard.dataset.taskId),
          targetColumnId: Number(col.dataset.columnId),
          orderedTaskIds
        })
      });

      if (!response.ok) {
        throw new Error("Move request failed");
      }

      const result = await response.json();
      draggedCard.classList.toggle("task-card--done", Boolean(result.isDone));

      const dueStat = draggedCard.querySelector("[data-due-stat]");
      if (dueStat) {
        dueStat.classList.toggle("task-card__stat--done", Boolean(result.isDone));
        if (result.isDone) {
          dueStat.classList.remove("task-card__stat--overdue", "fw-semibold");
        }
      }
    } catch {
      // Revert DOM if server save fails
      if (originZone && draggedCard) {
        originZone.appendChild(draggedCard);
        refreshColumnStates();
      }
      window.location.reload();
    }
  });
});