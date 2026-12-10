(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const boardSection = document.getElementById('kanbanBoardSection');
    if (!boardSection) return;

    const canDrag = boardSection.dataset.canDrag !== 'false';
    const projectKey = boardSection.dataset.projectKey || 'PRJ-DESIGN-1';

    const searchInput = document.getElementById('kanbanSearchInput');
    const priorityFilter = document.getElementById('kanbanPriorityFilter');
    const assigneeFilter = document.getElementById('kanbanAssigneeFilter');
    const onlyMineBtn = document.getElementById('kanbanOnlyMineBtn');
    const visibleCountEl = document.getElementById('kanbanVisibleCount');

    const createTaskModalEl = document.getElementById('createTaskModal');
    const createTaskForm = document.getElementById('createTaskForm');
    const newTaskColumnSelect = document.getElementById('newTaskColumn');

    const { escapeHtml } = window.TaskFlow;

    const currentUserCode = 'AS';
    let onlyMine = false;
    let draggedCard = null;
    let nextTaskId = 13;

    const PRIORITY_RANK = {
      Critical: 0,
      High: 1,
      Medium: 2,
      Low: 3,
    };

    const AVATAR_BY_CODE = {
      AS: { name: 'Alex Smith', variant: 'blue' },
      SM: { name: 'Sara Mansour', variant: 'blue' },
      OK: { name: 'Omar Khaled', variant: 'slate' },
    };

    const CALENDAR_ICON = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
        </svg>`;

    function updateColumnCounts() {
      let totalTasks = 0;
      let visibleTasks = 0;

      document.querySelectorAll('.kanban-col').forEach((col) => {
        const cards = Array.from(col.querySelectorAll('.kanban-card'));
        const visibleInCol = cards.filter(
          (c) => !c.classList.contains('d-none'),
        ).length;

        totalTasks += cards.length;
        visibleTasks += visibleInCol;

        const badge = col.querySelector('[data-col-count]');
        if (badge) badge.textContent = String(visibleInCol);
      });

      if (visibleCountEl) {
        visibleCountEl.textContent = `Showing ${visibleTasks} of ${totalTasks} tasks`;
      }
    }

    function applyFilters() {
      const term = (searchInput?.value || '').trim().toLowerCase();
      const priority = priorityFilter?.value || 'All';
      const assignee = onlyMine
        ? currentUserCode
        : assigneeFilter?.value || 'All';

      document.querySelectorAll('.kanban-card').forEach((card) => {
        const matchesPriority =
          priority === 'All' || card.dataset.priority === priority;
        const matchesAssignee =
          assignee === 'All' || card.dataset.assignee === assignee;
        const haystack =
          `${card.dataset.search || ''} ${card.textContent || ''}`.toLowerCase();
        const matchesSearch = !term || haystack.includes(term);

        card.classList.toggle(
          'd-none',
          !(matchesPriority && matchesAssignee && matchesSearch),
        );
      });

      updateColumnCounts();
    }

    function attachDragEvents(card) {
      if (!canDrag) {
        card.setAttribute('draggable', 'false');
        card.style.cursor = 'default';
        return;
      }

      card.addEventListener('dragstart', (event) => {
        draggedCard = card;
        card.classList.add('kanban-card--dragging');
        event.dataTransfer?.setData('text/plain', card.dataset.taskId || '');
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('kanban-card--dragging');
        draggedCard = null;
        document
          .querySelectorAll('.kanban-col__body--dragover')
          .forEach((z) => z.classList.remove('kanban-col__body--dragover'));
      });
    }

    function getDragAfterElement(container, y) {
      const cards = Array.from(
        container.querySelectorAll('.kanban-card:not(.kanban-card--dragging)'),
      );

      return cards.reduce(
        (closest, child) => {
          const box = child.getBoundingClientRect();
          const offset = y - box.top - box.height / 2;
          if (offset < 0 && offset > closest.offset) {
            return { offset, element: child };
          }
          return closest;
        },
        { offset: Number.NEGATIVE_INFINITY, element: null },
      ).element;
    }

    function buildCardElement({
      title,
      priority,
      assigneeCode,
      tags,
      dueLabel,
      isDone,
    }) {
      const id = nextTaskId++;
      const taskKey = `${projectKey}-${id}`;
      const priorityClass = `kanban-badge--${priority.toLowerCase()}`;
      const assigneeInfo = AVATAR_BY_CODE[assigneeCode];

      const tagsHtml = tags.length
        ? `<div class="kanban-card__tags d-flex flex-wrap gap-2">
                       ${tags.map((tag) => `<span class="kanban-tag">${escapeHtml(tag)}</span>`).join('')}
                   </div>`
        : '';

      const hasFooterContent = Boolean(dueLabel || assigneeInfo);
      const footerHtml = hasFooterContent
        ? `<footer class="kanban-card__foot d-flex align-items-center justify-content-between">
                       <div class="kanban-card__meta d-inline-flex align-items-center gap-2">
                           ${
                             dueLabel
                               ? `<span class="kanban-card__due d-inline-flex align-items-center gap-1" title="Due date">${CALENDAR_ICON}<span>${escapeHtml(dueLabel)}</span></span>`
                               : ''
                           }
                       </div>
                       ${
                         assigneeInfo
                           ? `<span class="kanban-avatar kanban-avatar--${assigneeInfo.variant} d-inline-flex align-items-center justify-content-center rounded-circle fw-bold" title="${escapeHtml(assigneeInfo.name)}">${escapeHtml(assigneeCode)}</span>`
                           : ''
                       }
                   </footer>`
        : `<div class="kanban-card__divider"></div>`;

      const article = document.createElement('article');
      article.className = `kanban-card ${isDone ? 'kanban-card--done' : ''}`;
      article.setAttribute('draggable', String(canDrag));
      article.dataset.taskId = String(id);
      article.dataset.priority = priority;
      article.dataset.assignee = assigneeCode || '';
      article.dataset.search = `${taskKey} ${title} ${tags.join(' ')}`;

      article.innerHTML = `
                <div class="kanban-card__top d-flex align-items-center justify-content-between gap-2">
                    <span class="kanban-card__key">${escapeHtml(taskKey)}</span>
                    <span class="kanban-badge ${priorityClass}">${escapeHtml(priority)}</span>
                </div>
                <a class="kanban-card__title text-decoration-none" href="task-details.html">${escapeHtml(title)}</a>
                ${tagsHtml}
                ${footerHtml}`;

      attachDragEvents(article);
      return article;
    }

    // Open Create Card modal pre-selected to the clicked column
    document.querySelectorAll('[data-open-create-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const colId = btn.getAttribute('data-open-create-modal');
        if (newTaskColumnSelect && colId) {
          newTaskColumnSelect.value = colId;
        }
        if (createTaskModalEl && window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(createTaskModalEl).show();
        }
      });
    });

    // Column menu sort actions
    document.querySelectorAll('[data-sort-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const colId = btn.getAttribute('data-sort-col');
        const sortBy = btn.getAttribute('data-sort-by');
        const zone = document.querySelector(`[data-dropzone="${colId}"]`);
        if (!zone) return;

        const cards = Array.from(zone.querySelectorAll('.kanban-card'));
        cards.sort((a, b) => {
          if (sortBy === 'priority') {
            const rankA = PRIORITY_RANK[a.dataset.priority] ?? 99;
            const rankB = PRIORITY_RANK[b.dataset.priority] ?? 99;
            return rankA - rankB;
          }
          return Number(a.dataset.taskId || 0) - Number(b.dataset.taskId || 0);
        });

        cards.forEach((card) => zone.appendChild(card));
      });
    });

    // Initialize drag & drop
    document.querySelectorAll('.kanban-card').forEach(attachDragEvents);

    if (canDrag) {
      document.querySelectorAll('[data-dropzone]').forEach((zone) => {
        zone.addEventListener('dragover', (event) => {
          event.preventDefault();
          zone.classList.add('kanban-col__body--dragover');
          if (!draggedCard) return;

          const afterElement = getDragAfterElement(zone, event.clientY);
          if (afterElement == null) {
            zone.appendChild(draggedCard);
          } else {
            zone.insertBefore(draggedCard, afterElement);
          }
        });

        zone.addEventListener('dragleave', () => {
          zone.classList.remove('kanban-col__body--dragover');
        });

        zone.addEventListener('drop', (event) => {
          event.preventDefault();
          zone.classList.remove('kanban-col__body--dragover');
          if (!draggedCard) return;

          const col = zone.closest('.kanban-col');
          const isDone = col?.dataset.columnName === 'Done';
          draggedCard.classList.toggle('kanban-card--done', isDone);
          updateColumnCounts();
        });
      });
    }

    // Toolbar filters
    searchInput?.addEventListener('input', applyFilters);
    priorityFilter?.addEventListener('change', applyFilters);
    assigneeFilter?.addEventListener('change', () => {
      if (onlyMine) {
        onlyMine = false;
        onlyMineBtn?.classList.remove('is-active');
        onlyMineBtn?.setAttribute('aria-pressed', 'false');
      }
      applyFilters();
    });

    onlyMineBtn?.addEventListener('click', () => {
      onlyMine = !onlyMine;
      onlyMineBtn.classList.toggle('is-active', onlyMine);
      onlyMineBtn.setAttribute('aria-pressed', String(onlyMine));
      if (onlyMine && assigneeFilter) assigneeFilter.value = 'All';
      applyFilters();
    });

    // Create Card modal form submit
    createTaskForm?.addEventListener('submit', (event) => {
      event.preventDefault();

      const title = document.getElementById('newTaskTitle')?.value.trim();
      const colId = newTaskColumnSelect?.value || '1';
      const priority =
        document.getElementById('newTaskPriority')?.value || 'Medium';
      const assigneeCode =
        document.getElementById('newTaskAssignee')?.value || '';
      const rawTags = document.getElementById('newTaskTags')?.value || '';
      const dueRaw = document.getElementById('newTaskDue')?.value || '';

      if (!title) return;

      const tags = rawTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 5);

      let dueLabel = '';
      if (dueRaw) {
        const parsed = new Date(`${dueRaw}T00:00:00`);
        if (!Number.isNaN(parsed.getTime())) {
          dueLabel = parsed.toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
          });
        }
      }

      const zone = document.querySelector(`[data-dropzone="${colId}"]`);
      const col = zone?.closest('.kanban-col');
      if (zone) {
        const card = buildCardElement({
          title,
          priority,
          assigneeCode,
          tags,
          dueLabel,
          isDone: col?.dataset.columnName === 'Done',
        });
        zone.appendChild(card);
      }

      createTaskForm.reset();
      applyFilters();
      window.bootstrap?.Modal.getInstance(createTaskModalEl)?.hide();
    });

    updateColumnCounts();
  });
})();
