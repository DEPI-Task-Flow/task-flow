(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.querySelector('.task-detail-page');
    if (!page) return;

    const { escapeHtml, getInitials } = window.TaskFlow;

    // Escape key returns to Kanban Board when not typing or inside an open modal
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('.modal.show')) return;

      const boardUrl = page.dataset.boardUrl;
      if (boardUrl) window.location.href = boardUrl;
    });

    // Copy code snippet button
    function bindCopyButtons(scope = document) {
      scope.querySelectorAll('[data-copy-code]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const pre = btn.closest('.task-code-card')?.querySelector('pre');
          if (!pre) return;
          try {
            await navigator.clipboard.writeText(pre.textContent || '');
            const original = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => {
              btn.textContent = original;
            }, 1500);
          } catch {
            // Clipboard unavailable in restricted context
          }
        });
      });
    }
    bindCopyButtons();

    // Description inline edit + formatting toolbar
    const descReadView = document.getElementById('descReadView');
    const descEditForm = document.getElementById('descEditForm');
    const descTextarea = document.getElementById('descTextarea');
    const descCancelBtn = document.getElementById('descCancelBtn');

    function openDescriptionEditor() {
      if (!descEditForm || !descReadView) return;
      descReadView.classList.add('d-none');
      descEditForm.classList.remove('d-none');
      descTextarea?.focus();
    }

    function closeDescriptionEditor() {
      if (!descEditForm || !descReadView) return;
      descEditForm.classList.add('d-none');
      descReadView.classList.remove('d-none');
    }

    descReadView?.addEventListener('click', (event) => {
      if (event.target.closest('[data-copy-code]')) return;
      if (descReadView.classList.contains('task-detail-desc--editable')) {
        openDescriptionEditor();
      }
    });

    descCancelBtn?.addEventListener('click', closeDescriptionEditor);

    document.querySelectorAll('[data-rte]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-rte');
        openDescriptionEditor();
        if (!descTextarea || action === 'edit') return;

        const start = descTextarea.selectionStart;
        const end = descTextarea.selectionEnd;
        const selected = descTextarea.value.slice(start, end) || 'text';
        const wrappers = { bold: '**', italic: '*', code: '`' };
        const wrap = wrappers[action] || '';

        descTextarea.setRangeText(
          `${wrap}${selected}${wrap}`,
          start,
          end,
          'select',
        );
        descTextarea.focus();
      });
    });

    descEditForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const raw = (descTextarea?.value || '').trim();

      if (!raw) {
        descReadView.innerHTML =
          '<p class="task-detail-desc__placeholder">No description yet. Click to add context, acceptance notes, or code snippets.</p>';
      } else {
        const formatted = escapeHtml(raw)
          .replace(/`([^`]+)`/g, '<code class="task-inline-code">$1</code>')
          .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
          .replace(/\*([^*]+)\*/g, '<em>$1</em>')
          .replace(/\n/g, '<br />');
        descReadView.innerHTML = `<p class="mb-0">${formatted}</p>`;
      }
      closeDescriptionEditor();
    });

    // Subtasks toggle, progress bar, add, and remove
    const subtasksList = document.getElementById('subtasksList');
    const subtaskSummaryText = document.getElementById('subtaskSummaryText');
    const subtaskProgressBar = document.getElementById('subtaskProgressBar');
    const openAddSubtaskBtn = document.getElementById('openAddSubtaskBtn');
    const addSubtaskForm = document.getElementById('addSubtaskForm');
    const newSubtaskInput = document.getElementById('newSubtaskInput');
    const cancelAddSubtaskBtn = document.getElementById('cancelAddSubtaskBtn');

    function refreshSubtaskProgress() {
      if (!subtasksList) return;
      const rows = Array.from(
        subtasksList.querySelectorAll('[data-subtask-row]'),
      );
      const total = rows.length;
      const done = rows.filter((r) =>
        r.classList.contains('task-subtask--done'),
      ).length;
      const pct = total > 0 ? Math.round((done * 100) / total) : 0;

      if (subtaskSummaryText) {
        subtaskSummaryText.textContent = `${done} of ${total} completed (${pct}%)`;
      }
      if (subtaskProgressBar) {
        subtaskProgressBar.style.width = `${pct}%`;
      }
    }

    subtasksList?.addEventListener('click', (event) => {
      const toggleBtn = event.target.closest('[data-subtask-toggle]');
      if (toggleBtn && !toggleBtn.disabled) {
        const row = toggleBtn.closest('[data-subtask-row]');
        const isDone = row.classList.toggle('task-subtask--done');
        toggleBtn.setAttribute('aria-pressed', String(isDone));

        const pill = row.querySelector('[data-subtask-pill]');
        if (pill) {
          const prefix = (pill.textContent || 'TF').split('·')[0].trim();
          pill.textContent = `${prefix} · ${isDone ? 'Done' : 'Pending'}`;
          pill.classList.toggle('task-subtask__pill--pending', !isDone);
        }
        refreshSubtaskProgress();
        return;
      }

      const removeBtn = event.target.closest('[data-remove-subtask]');
      if (removeBtn) {
        removeBtn.closest('[data-subtask-row]')?.remove();
        refreshSubtaskProgress();
      }
    });

    openAddSubtaskBtn?.addEventListener('click', () => {
      openAddSubtaskBtn.classList.add('d-none');
      addSubtaskForm?.classList.remove('d-none');
      newSubtaskInput?.focus();
    });

    cancelAddSubtaskBtn?.addEventListener('click', () => {
      addSubtaskForm?.classList.add('d-none');
      openAddSubtaskBtn?.classList.remove('d-none');
      if (newSubtaskInput) newSubtaskInput.value = '';
    });

    addSubtaskForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = newSubtaskInput?.value.trim();
      if (!title || !subtasksList) return;

      const id = Date.now();
      const row = document.createElement('div');
      row.className =
        'task-subtask d-flex align-items-center justify-content-between gap-2 border px-3 py-2';
      row.dataset.subtaskRow = String(id);
      row.innerHTML = `
                <button type="button" class="task-subtask__toggle d-flex align-items-center gap-2 bg-transparent border-0 p-0 text-start flex-grow-1" data-subtask-toggle="${id}" aria-pressed="false">
                    <span class="task-subtask__box d-inline-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                    </span>
                    <span class="task-subtask__text">${escapeHtml(title)}</span>
                </button>
                <div class="d-inline-flex align-items-center gap-2 flex-shrink-0">
                    <span class="task-subtask__pill task-subtask__pill--pending border px-2 py-1 fw-semibold" data-subtask-pill>AR · Pending</span>
                    <button type="button" class="task-subtask__remove bg-transparent border-0 p-0" data-remove-subtask aria-label="Remove subtask">×</button>
                </div>`;

      subtasksList.appendChild(row);
      newSubtaskInput.value = '';
      addSubtaskForm.classList.add('d-none');
      openAddSubtaskBtn?.classList.remove('d-none');
      refreshSubtaskProgress();
    });

    // Comments: mention helper, post, delete
    const commentsList = document.getElementById('commentsList');
    const commentsHeading = document.getElementById('commentsHeading');
    const commentForm = document.getElementById('commentForm');
    const commentTextarea = document.getElementById('commentTextarea');
    const mentionHelperBtn = document.getElementById('mentionHelperBtn');

    function updateCommentsHeading() {
      if (!commentsList || !commentsHeading) return;
      const count = commentsList.querySelectorAll('.task-comment').length;
      const span = commentsHeading.querySelector('span');
      if (span) span.textContent = `Comments (${count})`;
    }

    mentionHelperBtn?.addEventListener('click', () => {
      if (!commentTextarea) return;
      const name = mentionHelperBtn.dataset.firstMember || 'Teammate';
      const spacer =
        commentTextarea.value && !commentTextarea.value.endsWith(' ')
          ? ' '
          : '';
      commentTextarea.value += `${spacer}@${name} `;
      commentTextarea.focus();
    });

    commentForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const content = commentTextarea?.value.trim();
      if (!content || !commentsList) return;

      const article = document.createElement('article');
      article.className =
        'task-comment d-flex align-items-start gap-3 border p-3';
      article.innerHTML = `
                <span class="task-avatar task-avatar--black d-inline-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0">AR</span>
                <div class="flex-grow-1">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                        <div class="d-inline-flex align-items-center gap-2">
                            <strong class="task-comment__author">Alex Rivera</strong>
                            <span class="task-comment__role">Owner</span>
                        </div>
                        <div class="d-inline-flex align-items-center gap-2">
                            <span class="task-comment__time">just now</span>
                            <button type="button" class="task-comment__delete bg-transparent border-0 p-0" aria-label="Delete comment">×</button>
                        </div>
                    </div>
                    <p class="task-comment__text mb-0">${escapeHtml(content)}</p>
                </div>`;

      commentsList.appendChild(article);
      commentTextarea.value = '';
      updateCommentsHeading();
    });

    commentsList?.addEventListener('click', (event) => {
      const delBtn = event.target.closest('.task-comment__delete');
      if (!delBtn) return;
      delBtn.closest('.task-comment')?.remove();
      updateCommentsHeading();
    });

    // Workflow Status & Priority color updates
    const statusSelect = document.querySelector(
      '.task-rail select[name="boardColumnId"]',
    );
    const prioritySelect = document.querySelector(
      '.task-rail select[name="priority"]',
    );

    statusSelect?.addEventListener('change', () => {
      statusSelect.classList.remove(
        'task-rail__select--progress',
        'task-rail__select--done',
      );
      if (statusSelect.value === '2')
        statusSelect.classList.add('task-rail__select--progress');
      if (statusSelect.value === '4')
        statusSelect.classList.add('task-rail__select--done');
    });

    prioritySelect?.addEventListener('change', () => {
      prioritySelect.classList.remove(
        'task-rail__select--critical',
        'task-rail__select--high',
      );
      if (prioritySelect.value === 'Critical') {
        prioritySelect.classList.add('task-rail__select--critical');
      } else if (prioritySelect.value === 'High') {
        prioritySelect.classList.add('task-rail__select--high');
      }
    });

    // Assignees toggle, add, remove
    const toggleAssignFormBtn = document.getElementById('toggleAssignFormBtn');
    const addAssigneeForm = document.getElementById('addAssigneeForm');

    toggleAssignFormBtn?.addEventListener('click', () => {
      addAssigneeForm?.classList.toggle('d-none');
    });

    addAssigneeForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const select = addAssigneeForm.querySelector('select');
      const selectedOpt = select?.options[select.selectedIndex];
      if (!selectedOpt) return;

      const name = selectedOpt.textContent.trim();
      const initials = getInitials(name);
      const card = document.createElement('div');
      card.className =
        'task-rail__assignee-card d-flex align-items-center justify-content-between gap-2 border p-2';
      card.innerHTML = `
                <div class="d-flex align-items-center gap-2">
                    <span class="task-avatar task-avatar--blue d-inline-flex align-items-center justify-content-center rounded-circle fw-bold flex-shrink-0">${escapeHtml(initials)}</span>
                    <div class="lh-sm">
                        <div class="task-rail__assignee-name fw-bold">${escapeHtml(name)}</div>
                        <div class="task-rail__assignee-sub">Secondary · Member</div>
                    </div>
                </div>
                <button type="button" class="task-rail__remove bg-transparent border-0 p-1" aria-label="Remove ${escapeHtml(name)}">×</button>`;

      addAssigneeForm.before(card);
      selectedOpt.remove();
      addAssigneeForm.classList.add('d-none');

      if (select.options.length === 0) {
        toggleAssignFormBtn?.classList.add('d-none');
      }
    });

    document.querySelector('.task-rail')?.addEventListener('click', (event) => {
      const removeAssigneeBtn = event.target.closest('.task-rail__remove');
      if (removeAssigneeBtn) {
        removeAssigneeBtn.closest('.task-rail__assignee-card')?.remove();
        return;
      }

      const removeTagBtn = event.target.closest('.task-rail__tag-remove');
      if (removeTagBtn) {
        removeTagBtn.closest('.task-rail__tag')?.remove();
      }
    });

    // Estimated Hours live range sync
    const hoursRange = document.getElementById('estimatedHoursRange');
    const railHoursLabel = document.getElementById('railHoursLabel');
    const headerHoursLabel = document.getElementById('headerHoursLabel');

    function syncHoursLabels(val) {
      if (railHoursLabel) railHoursLabel.textContent = `${val}h`;
      if (headerHoursLabel) headerHoursLabel.textContent = `${val}h allocation`;
    }

    hoursRange?.addEventListener('input', () => {
      syncHoursLabels(hoursRange.value);
    });

    // Tags toggle + add
    const toggleAddTagBtn = document.getElementById('toggleAddTagBtn');
    const addTagForm = document.getElementById('addTagForm');
    const newTagInput = document.getElementById('newTagInput');

    toggleAddTagBtn?.addEventListener('click', () => {
      addTagForm?.classList.toggle('d-none');
      if (!addTagForm?.classList.contains('d-none')) {
        newTagInput?.focus();
      }
    });

    addTagForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const tagName = newTagInput?.value.trim();
      if (!tagName) return;

      const tagsContainer = addTagForm.previousElementSibling;
      if (tagsContainer) {
        const index =
          tagsContainer.querySelectorAll('.task-rail__tag').length % 4;
        const span = document.createElement('span');
        span.className = `task-rail__tag task-rail__tag--c${index} d-inline-flex align-items-center gap-1 px-2 py-1 fw-semibold`;
        span.innerHTML = `
                    <span>${escapeHtml(tagName)}</span>
                    <button type="button" class="task-rail__tag-remove bg-transparent border-0 p-0" aria-label="Remove ${escapeHtml(tagName)}">×</button>`;
        tagsContainer.appendChild(span);
      }

      newTagInput.value = '';
      addTagForm.classList.add('d-none');
    });

    // Edit Task Modal save
    const editTaskForm = document.getElementById('editTaskForm');
    editTaskForm?.addEventListener('submit', (event) => {
      event.preventDefault();

      const newTitle = document.getElementById('editTaskTitle')?.value.trim();
      const newStatus = document.getElementById('editTaskColumn')?.value;
      const newPriority = document.getElementById('editTaskPriority')?.value;
      const newDue = document.getElementById('editTaskDue')?.value;
      const newHours = document.getElementById('editTaskHours')?.value;

      if (newTitle) {
        const mainTitle = document.querySelector('.task-detail-main__title');
        const headerTitle = document.querySelector(
          '.task-detail-header__title',
        );
        if (mainTitle) mainTitle.textContent = newTitle;
        if (headerTitle) headerTitle.textContent = `CLD-104: ${newTitle}`;
      }

      if (statusSelect && newStatus) {
        statusSelect.value = newStatus;
        statusSelect.dispatchEvent(new Event('change'));
      }

      if (prioritySelect && newPriority) {
        prioritySelect.value = newPriority;
        prioritySelect.dispatchEvent(new Event('change'));
      }

      const dueInput = document.querySelector(
        '.task-rail input[name="dueDate"]',
      );
      if (dueInput && newDue) dueInput.value = newDue;

      if (hoursRange && newHours) {
        hoursRange.value = newHours;
        syncHoursLabels(newHours);
      }

      window.bootstrap?.Modal.getInstance(
        document.getElementById('editTaskModal'),
      )?.hide();
    });
  });
})();
