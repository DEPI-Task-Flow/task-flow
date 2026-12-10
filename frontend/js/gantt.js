(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const panel = document.getElementById('ganttPanel');
    const splitContainer = document.getElementById('ganttSplit');
    const dataScript = document.getElementById('ganttInitialData');
    if (!panel || !splitContainer || !dataScript) return;

    const { escapeHtml, getInitials } = window.TaskFlow;

    const canEdit = panel.dataset.canEdit !== 'false';
    const todayIso =
      panel.dataset.todayIso || new Date().toISOString().slice(0, 10);
    const rangeLabelEl = document.getElementById('ganttRangeLabel');
    const assigneeFilterEl = document.getElementById('ganttAssigneeFilter');
    const criticalBtn = document.getElementById('ganttCriticalBtn');
    const criticalPill = document.getElementById('ganttCriticalPill');
    const toggleWbsBtn = document.getElementById('ganttToggleWbsBtn');
    const fullscreenBtn = document.getElementById('ganttFullscreenBtn');
    const tooltipEl = document.getElementById('ganttTooltip');
    const toastEl = document.getElementById('ganttToast');
    const addTaskForm = document.getElementById('ganttAddTaskForm');

    const SCALE_CONFIG = {
      day: { days: 14, colWidth: 58, stepDays: 7 },
      week: { days: 28, colWidth: 38, stepDays: 7 },
      month: { days: 42, colWidth: 26, stepDays: 14 },
      quarter: { days: 90, colWidth: 14, stepDays: 30 },
    };

    const ASSIGNEE_MAP = {
      AR: 'Alex Rivera',
      SM: 'Sara Mansour',
      OK: 'Omar Khaled',
    };

    let phases = [];
    try {
      phases = JSON.parse(dataScript.textContent || '[]');
    } catch {
      phases = [];
    }

    const state = {
      scale: 'week',
      windowStart: parseIso(panel.dataset.windowStartIso || todayIso),
      assignee: 'All',
      showCritical: true,
      wbsCollapsed: false,
      mobileMode: 'split',
      collapsedPhases: new Set(),
      nextTaskId: 200,
    };

    let toastTimer = null;

    function parseIso(iso) {
      const [y, m, d] = String(iso).split('-').map(Number);
      return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
    }

    function formatIso(date) {
      return date.toISOString().slice(0, 10);
    }

    function addDays(date, days) {
      const copy = new Date(date.getTime());
      copy.setUTCDate(copy.getUTCDate() + days);
      return copy;
    }

    function diffDays(a, b) {
      return Math.round((b.getTime() - a.getTime()) / 86400000);
    }

    function formatShortDate(date) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
    }

    function showToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.hidden = true;
      }, 2400);
    }

    function showTooltip(event, html) {
      if (!tooltipEl) return;
      tooltipEl.innerHTML = html;
      tooltipEl.hidden = false;
      positionTooltip(event);
    }

    function positionTooltip(event) {
      if (!tooltipEl || tooltipEl.hidden) return;
      const pad = 12;
      const x = Math.min(
        window.innerWidth - tooltipEl.offsetWidth - pad,
        event.clientX + pad,
      );
      const y = Math.min(
        window.innerHeight - tooltipEl.offsetHeight - pad,
        event.clientY + pad,
      );
      tooltipEl.style.left = `${Math.max(pad, x)}px`;
      tooltipEl.style.top = `${Math.max(pad, y)}px`;
    }

    function hideTooltip() {
      if (tooltipEl) tooltipEl.hidden = true;
    }

    function getFilteredPhases() {
      return phases
        .map((phase) => {
          const tasks =
            state.assignee === 'All'
              ? phase.tasks
              : phase.tasks.filter((t) => t.assigneeId === state.assignee);
          return { ...phase, tasks };
        })
        .filter((phase) => phase.tasks.length > 0);
    }

    function findTaskById(taskId) {
      for (const phase of phases) {
        const match = phase.tasks.find((t) => t.id === taskId);
        if (match) return { phase, task: match };
      }
      return null;
    }

    function syncPhaseMilestone(phase) {
      if (!phase.milestone || phase.tasks.length === 0) return;
      const latest = phase.tasks.reduce(
        (max, t) => (t.endDate > max ? t.endDate : max),
        phase.tasks[0].endDate,
      );
      phase.milestone.date = latest;
    }

    function render() {
      const cfg = SCALE_CONFIG[state.scale] || SCALE_CONFIG.week;
      const totalDays = cfg.days;
      const colWidth = cfg.colWidth;
      const canvasWidth = totalDays * colWidth;
      const windowStart = state.windowStart;
      const windowEnd = addDays(windowStart, totalDays - 1);
      const todayDate = parseIso(todayIso);

      if (rangeLabelEl) {
        rangeLabelEl.textContent = `${formatShortDate(windowStart)} – ${formatShortDate(windowEnd)}, ${windowEnd.getUTCFullYear()}`;
      }

      const visiblePhases = getFilteredPhases();

      // Build WBS and Timeline rows in lockstep
      let wbsRowsHtml = '';
      let barRowsHtml = '';

      if (visiblePhases.length === 0) {
        wbsRowsHtml = `<div class="gantt-row px-3 text-muted">No matching scheduled tasks.</div>`;
        barRowsHtml = `<div class="gantt-row"></div>`;
      } else {
        visiblePhases.forEach((phase) => {
          const isCollapsed = state.collapsedPhases.has(phase.id);

          wbsRowsHtml += `
                        <div class="gantt-row gantt-row--phase">
                            <div class="gantt-wbs__phase">
                                <button type="button" class="gantt-phase-toggle" data-phase-toggle="${escapeHtml(phase.id)}" aria-expanded="${!isCollapsed}">
                                    <span aria-hidden="true">${isCollapsed ? '▸' : '▾'}</span>
                                    <span>${escapeHtml(phase.title)}</span>
                                </button>
                                <span class="text-muted fw-normal">${phase.tasks.length}</span>
                            </div>
                        </div>`;

          barRowsHtml += `<div class="gantt-row gantt-row--phase"></div>`;

          if (isCollapsed) return;

          phase.tasks.forEach((task) => {
            wbsRowsHtml += `
                            <div class="gantt-row">
                                <div class="gantt-wbs__task">
                                    <a class="gantt-wbs__task-link" href="${escapeHtml(task.detailsUrl || 'task-details.html')}" title="${escapeHtml(task.title)}">
                                        <span class="gantt-wbs__key">${escapeHtml(task.taskKey)}</span>${escapeHtml(task.title)}
                                    </a>
                                    <span class="gantt-avatar" title="${escapeHtml(task.assigneeName || 'Unassigned')}">${escapeHtml(task.assigneeInitials || '--')}</span>
                                </div>
                            </div>`;

            const tStart = parseIso(task.startDate);
            const tEnd = parseIso(task.endDate);
            const startOffset = diffDays(windowStart, tStart);
            const durationDays = Math.max(1, diffDays(tStart, tEnd) + 1);
            const leftPx = startOffset * colWidth;
            const widthPx = Math.max(colWidth, durationDays * colWidth);

            const isCrit = state.showCritical && task.isCritical;
            const barVariant = isCrit
              ? 'gantt-bar--critical'
              : task.visualState === 'done'
                ? 'gantt-bar--done'
                : task.visualState === 'progress'
                  ? 'gantt-bar--progress'
                  : 'gantt-bar--planned';

            const handlesHtml = canEdit
              ? `<span class="gantt-bar__handle gantt-bar__handle--left" data-resize="left" aria-hidden="true"></span>
                               <span class="gantt-bar__handle gantt-bar__handle--right" data-resize="right" aria-hidden="true"></span>`
              : '';

            barRowsHtml += `
                            <div class="gantt-row">
                                <div class="gantt-bar ${barVariant} ${canEdit ? 'gantt-bar--editable' : ''}"
                                     data-task-id="${task.id}"
                                     style="left: ${leftPx}px; width: ${widthPx}px;">
                                    <div class="gantt-bar__fill" style="width: ${task.progress || 0}%"></div>
                                    <span class="gantt-bar__label">${escapeHtml(task.title)} (${task.progress || 0}%)</span>
                                    ${handlesHtml}
                                </div>
                            </div>`;
          });

          if (phase.milestone) {
            const ms = phase.milestone;
            const msDate = parseIso(ms.date);
            const msLeft = (diffDays(windowStart, msDate) + 0.5) * colWidth;
            const diamondMod = ms.isCompleted
              ? 'gantt-milestone-diamond--done'
              : state.showCritical && ms.isCritical
                ? 'gantt-milestone-diamond--critical'
                : '';

            wbsRowsHtml += `
                            <div class="gantt-row">
                                <div class="gantt-wbs__milestone">
                                    <span class="gantt-legend__diamond" aria-hidden="true"></span>
                                    <span class="text-truncate">${escapeHtml(ms.title)}</span>
                                </div>
                            </div>`;

            barRowsHtml += `
                            <div class="gantt-row">
                                <div class="gantt-milestone-wrap"
                                     data-milestone-title="${escapeHtml(ms.title)}"
                                     data-milestone-date="${escapeHtml(ms.date)}"
                                     style="left: ${msLeft}px;">
                                    <span class="gantt-milestone-diamond ${diamondMod}" aria-hidden="true"></span>
                                    <span class="gantt-milestone-label">${escapeHtml(ms.shortLabel)} · ${escapeHtml(formatShortDate(msDate))}</span>
                                </div>
                            </div>`;
          }
        });
      }

      // Build timeline header ticks & background columns
      let ticksHtml = '';
      let gridColsHtml = '';
      for (let i = 0; i < totalDays; i++) {
        const dayDate = addDays(windowStart, i);
        const iso = formatIso(dayDate);
        const dow = dayDate.getUTCDay();
        const isWeekend = dow === 0 || dow === 6;
        const isToday = iso === todayIso;

        const topText =
          state.scale === 'quarter'
            ? dayDate.getUTCDate() === 1 || i === 0
              ? dayDate.toLocaleDateString('en-US', {
                  month: 'short',
                  timeZone: 'UTC',
                })
              : ''
            : dayDate.toLocaleDateString('en-US', {
                weekday: 'narrow',
                timeZone: 'UTC',
              });

        const bottomText =
          state.scale === 'quarter'
            ? dayDate.getUTCDate() % 7 === 1
              ? String(dayDate.getUTCDate())
              : ''
            : String(dayDate.getUTCDate());

        ticksHtml += `
                    <div class="gantt-tick ${isWeekend ? 'gantt-tick--weekend' : ''} ${isToday ? 'gantt-tick--today' : ''}" style="width: ${colWidth}px;">
                        <span>${escapeHtml(topText)}</span>
                        <span>${escapeHtml(bottomText)}</span>
                    </div>`;

        gridColsHtml += `<div class="gantt-grid-col ${isWeekend ? 'gantt-grid-col--weekend' : ''}" style="width: ${colWidth}px;"></div>`;
      }

      const todayOffset = diffDays(windowStart, todayDate);
      const todayLineHtml =
        todayOffset >= 0 && todayOffset < totalDays
          ? `<div class="gantt-today-line" style="left: ${(todayOffset + 0.5) * colWidth}px;"></div>`
          : '';

      splitContainer.classList.toggle(
        'gantt-split--graph-only',
        state.mobileMode === 'graph',
      );
      splitContainer.classList.toggle(
        'gantt-split--wbs-only',
        state.mobileMode === 'wbs',
      );

      splitContainer.innerHTML = `
                <div class="gantt-wbs ${state.wbsCollapsed ? 'gantt-wbs--collapsed' : ''}">
                    <div class="gantt-header gantt-wbs__head">
                        <span>Work Breakdown (WBS)</span>
                        <span>Owner</span>
                    </div>
                    ${wbsRowsHtml}
                </div>
                <div class="gantt-timeline">
                    <div class="gantt-timeline__canvas" style="width: ${canvasWidth}px;">
                        <div class="gantt-header gantt-timeline__head">${ticksHtml}</div>
                        <div class="gantt-grid-bg">${gridColsHtml}</div>
                        ${todayLineHtml}
                        <div class="gantt-bars-layer">${barRowsHtml}</div>
                    </div>
                </div>`;

      bindRenderedInteractions(colWidth);
    }

    function bindRenderedInteractions(colWidth) {
      // Phase collapse/expand
      splitContainer.querySelectorAll('[data-phase-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const phaseId = btn.getAttribute('data-phase-toggle');
          if (state.collapsedPhases.has(phaseId)) {
            state.collapsedPhases.delete(phaseId);
          } else {
            state.collapsedPhases.add(phaseId);
          }
          render();
        });
      });

      // Hover tooltips & drag/resize on task bars
      splitContainer.querySelectorAll('.gantt-bar').forEach((bar) => {
        const taskId = Number(bar.dataset.taskId);
        const found = findTaskById(taskId);
        if (!found) return;
        const { phase, task } = found;

        bar.addEventListener('mouseenter', (event) => {
          showTooltip(
            event,
            `<strong>${escapeHtml(task.taskKey)}: ${escapeHtml(task.title)}</strong><br/>
                         ${escapeHtml(task.startDate)} → ${escapeHtml(task.endDate)}<br/>
                         Status: ${escapeHtml(task.status)} · ${task.progress}% · ${escapeHtml(task.assigneeName)}`,
          );
        });
        bar.addEventListener('mousemove', positionTooltip);
        bar.addEventListener('mouseleave', hideTooltip);

        if (!canEdit) return;

        bar.addEventListener('mousedown', (downEvent) => {
          if (downEvent.button !== 0) return;
          downEvent.preventDefault();
          hideTooltip();

          const resizeDir = downEvent.target.getAttribute('data-resize');
          const startX = downEvent.clientX;
          const origLeft = parseFloat(bar.style.left) || 0;
          const origWidth = parseFloat(bar.style.width) || colWidth;
          let deltaDays = 0;

          bar.classList.add('gantt-bar--dragging');

          function onMouseMove(moveEvent) {
            const dx = moveEvent.clientX - startX;
            deltaDays = Math.round(dx / colWidth);

            if (resizeDir === 'right') {
              bar.style.width = `${Math.max(colWidth, origWidth + deltaDays * colWidth)}px`;
            } else if (resizeDir === 'left') {
              const maxShift = Math.floor(origWidth / colWidth) - 1;
              const clamped = Math.min(maxShift, deltaDays);
              bar.style.left = `${origLeft + clamped * colWidth}px`;
              bar.style.width = `${origWidth - clamped * colWidth}px`;
            } else {
              bar.style.left = `${origLeft + deltaDays * colWidth}px`;
            }
          }

          function onMouseUp() {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            bar.classList.remove('gantt-bar--dragging');

            if (deltaDays === 0) return;

            const origStart = parseIso(task.startDate);
            const origEnd = parseIso(task.endDate);
            let newStart = origStart;
            let newEnd = origEnd;

            if (resizeDir === 'right') {
              newEnd = addDays(origEnd, deltaDays);
              if (newEnd < newStart) newEnd = newStart;
            } else if (resizeDir === 'left') {
              newStart = addDays(origStart, deltaDays);
              if (newStart > newEnd) newStart = newEnd;
            } else {
              newStart = addDays(origStart, deltaDays);
              newEnd = addDays(origEnd, deltaDays);
            }

            task.startDate = formatIso(newStart);
            task.endDate = formatIso(newEnd);
            syncPhaseMilestone(phase);
            render();
            showToast(
              `Rescheduled ${task.taskKey} to ${task.startDate} → ${task.endDate}`,
            );
          }

          document.addEventListener('mousemove', onMouseMove);
          document.addEventListener('mouseup', onMouseUp);
        });
      });

      // Milestone tooltips
      splitContainer
        .querySelectorAll('.gantt-milestone-wrap')
        .forEach((msEl) => {
          msEl.addEventListener('mouseenter', (event) => {
            showTooltip(
              event,
              `<strong>Milestone: ${escapeHtml(msEl.dataset.milestoneTitle)}</strong><br/>Target Date: ${escapeHtml(msEl.dataset.milestoneDate)}`,
            );
          });
          msEl.addEventListener('mousemove', positionTooltip);
          msEl.addEventListener('mouseleave', hideTooltip);
        });
    }

    // Scale switcher
    document.querySelectorAll('[data-gantt-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scale = btn.getAttribute('data-gantt-scale') || 'week';
        document.querySelectorAll('[data-gantt-scale]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('gantt-scale__btn--active', active);
          b.classList.toggle('fw-semibold', active);
          b.classList.toggle('bg-transparent', !active);
        });
        render();
      });
    });

    // Today & Range Navigation
    document.getElementById('ganttTodayBtn')?.addEventListener('click', () => {
      state.windowStart = addDays(parseIso(todayIso), -5);
      render();
    });

    document.getElementById('ganttPrevRange')?.addEventListener('click', () => {
      const step = SCALE_CONFIG[state.scale]?.stepDays || 7;
      state.windowStart = addDays(state.windowStart, -step);
      render();
    });

    document.getElementById('ganttNextRange')?.addEventListener('click', () => {
      const step = SCALE_CONFIG[state.scale]?.stepDays || 7;
      state.windowStart = addDays(state.windowStart, step);
      render();
    });

    // Assignee filter
    assigneeFilterEl?.addEventListener('change', () => {
      state.assignee = assigneeFilterEl.value || 'All';
      render();
    });

    // Critical Path toggle
    criticalBtn?.addEventListener('click', () => {
      state.showCritical = !state.showCritical;
      criticalBtn.classList.toggle(
        'gantt-critical-btn--active',
        state.showCritical,
      );
      criticalBtn.setAttribute('aria-pressed', String(state.showCritical));
      if (criticalPill)
        criticalPill.textContent = state.showCritical ? 'Active' : 'Off';
      render();
    });

    // WBS collapse toggle
    toggleWbsBtn?.addEventListener('click', () => {
      state.wbsCollapsed = !state.wbsCollapsed;
      toggleWbsBtn.setAttribute('aria-pressed', String(state.wbsCollapsed));
      render();
    });

    // Fullscreen toggle
    fullscreenBtn?.addEventListener('click', () => {
      const isFs = panel.classList.toggle('gantt-panel--fullscreen');
      fullscreenBtn.setAttribute('aria-pressed', String(isFs));
    });

    // Mobile view mode toggle
    document.querySelectorAll('[data-gantt-mobile-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mobileMode =
          btn.getAttribute('data-gantt-mobile-mode') || 'split';
        document.querySelectorAll('[data-gantt-mobile-mode]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('gantt-scale__btn--active', active);
          b.classList.toggle('fw-semibold', active);
          b.classList.toggle('bg-transparent', !active);
          b.setAttribute('aria-pressed', String(active));
        });
        render();
      });
    });

    // Add Task modal submission
    addTaskForm?.addEventListener('submit', (event) => {
      event.preventDefault();

      const title = document.getElementById('ganttTaskTitle')?.value.trim();
      const status =
        document.getElementById('ganttTaskColumn')?.value || 'To Do';
      const priority =
        document.getElementById('ganttTaskPriority')?.value || 'Medium';
      const assigneeId =
        document.getElementById('ganttTaskAssignee')?.value || '';
      const phaseTag =
        document.getElementById('ganttTaskPhase')?.value.trim() ||
        'General Deliverables';
      const startDate =
        document.getElementById('ganttTaskStart')?.value || todayIso;
      let endDate = document.getElementById('ganttTaskDue')?.value || startDate;
      if (endDate < startDate) endDate = startDate;

      if (!title) return;

      let targetPhase = phases.find((p) =>
        p.title.toLowerCase().includes(phaseTag.toLowerCase()),
      );
      if (!targetPhase) {
        const idx = phases.length + 1;
        targetPhase = {
          id: `phase-${idx}`,
          title: `Phase ${idx}: ${phaseTag}`,
          tasks: [],
          milestone: {
            id: `ms-${idx}`,
            phaseId: `phase-${idx}`,
            title: `${phaseTag} Gate Approval`,
            shortLabel: `${phaseTag} Gate`,
            date: endDate,
            isCompleted: false,
            isCritical: priority === 'Critical',
            dependsOnTaskId: null,
          },
        };
        phases.push(targetPhase);
      }

      const id = state.nextTaskId++;
      const isDone = status === 'Done';
      const isProg = status === 'In Progress' || status === 'In Review';
      const assigneeName = ASSIGNEE_MAP[assigneeId] || 'Unassigned';

      targetPhase.tasks.push({
        id,
        taskKey: `CLD-${id}`,
        phaseId: targetPhase.id,
        title,
        status,
        priority,
        visualState: isDone ? 'done' : isProg ? 'progress' : 'planned',
        progress: isDone
          ? 100
          : status === 'In Review'
            ? 85
            : status === 'In Progress'
              ? 45
              : 0,
        isCritical: priority === 'Critical',
        startDate,
        endDate,
        isUnscheduled: false,
        assigneeId,
        assigneeInitials: assigneeId ? getInitials(assigneeName) : '--',
        assigneeName,
        detailsUrl: 'task-details.html',
      });

      syncPhaseMilestone(targetPhase);
      render();
      showToast(`Added CLD-${id} to the timeline`);

      addTaskForm.reset();
      window.bootstrap?.Modal.getInstance(
        document.getElementById('ganttAddTaskModal'),
      )?.hide();
    });

    render();
  });
})();
