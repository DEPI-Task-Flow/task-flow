document.addEventListener("DOMContentLoaded", () => {
  const panel = document.getElementById("ganttPanel");
  const splitEl = document.getElementById("ganttSplit");
  const dataNode = document.getElementById("ganttInitialData");
  if (!panel || !splitEl || !dataNode) return;

  const rescheduleUrl = panel.dataset.rescheduleUrl;
  const canEdit = panel.dataset.canEdit === "true";
  const todayIso = panel.dataset.todayIso;
  const baseWindowStartIso = panel.dataset.windowStartIso;
  const antiForgeryToken = document.querySelector('#ganttAntiForgeryForm input[name="__RequestVerificationToken"]')?.value || "";

  const FULL_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const phases = JSON.parse(dataNode.textContent || "[]");

  const ui = {
    scale: "week",
    windowOffsetDays: 0,
    criticalPath: true,
    wbsCollapsed: false,
    fullscreen: false,
    mobileMode: "split",
    collapsedPhases: {}
  };

  let geometry = null;
  let interaction = null;
  let suppressNextClick = false;
  let toastTimer = null;

  // Date Helpers (UTC safe)
  const parseIso = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };

  const toIso = (date) => {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const addDaysIso = (iso, days) => {
    const d = parseIso(iso);
    d.setUTCDate(d.getUTCDate() + days);
    return toIso(d);
  };

  const diffDaysIso = (startIso, endIso) =>
    Math.round((parseIso(endIso) - parseIso(startIso)) / 86400000);

  const formatShortDate = (iso) => {
    const d = parseIso(iso);
    return `${SHORT_MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, "0")}`;
  };

  const formatRangeHeader = (startIso, endIso) => {
    const s = parseIso(startIso);
    const e = parseIso(endIso);
    return `${formatShortDate(startIso)} – ${formatShortDate(endIso)}, ${e.getUTCFullYear()}`;
  };

  const escapeHtml = (val) =>
    String(val ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));

  const findTaskById = (id) => {
    for (const p of phases) {
      const match = p.tasks.find((t) => t.id === id);
      if (match) return match;
    }
    return null;
  };

  const showToast = (msg) => {
    const toast = document.getElementById("ganttToast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  };

  const showTooltip = (html, x, y) => {
    const tip = document.getElementById("ganttTooltip");
    if (!tip) return;
    tip.innerHTML = html;
    tip.hidden = false;
    const left = Math.min(window.innerWidth - tip.offsetWidth - 16, x + 14);
    const top = Math.min(window.innerHeight - tip.offsetHeight - 16, y + 14);
    tip.style.left = `${Math.max(8, left)}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  };

  const hideTooltip = () => {
    const tip = document.getElementById("ganttTooltip");
    if (tip) tip.hidden = true;
  };

  // Timeline Window Configuration
  const getWindowConfig = () => {
    let totalDays = 35;
    let minDayWidth = 28;
    let baseStart = baseWindowStartIso;

    if (ui.scale === "day") {
      totalDays = 16;
      minDayWidth = 56;
      baseStart = addDaysIso(todayIso, -5);
    } else if (ui.scale === "month") {
      totalDays = 56;
      minDayWidth = 18;
      baseStart = addDaysIso(baseWindowStartIso, -7);
    } else if (ui.scale === "quarter") {
      totalDays = 92;
      minDayWidth = 11;
      baseStart = addDaysIso(baseWindowStartIso, -10);
    }

    const startIso = addDaysIso(baseStart, ui.windowOffsetDays);
    const endIso = addDaysIso(startIso, totalDays - 1);
    return { scale: ui.scale, startIso, endIso, totalDays, minDayWidth };
  };

  const buildRows = () => {
    const rows = [];

    phases.forEach((phase) => {
      if (!phase.tasks.length) return;

      const starts = phase.tasks.map((t) => t.startDate).sort();
      const ends = phase.tasks.map((t) => t.endDate).sort();
      const pStart = starts[0];
      const pEnd = ends[ends.length - 1];
      const pDur = Math.max(1, diffDaysIso(pStart, pEnd) + 1);
      const avgProgress = Math.round(
        phase.tasks.reduce((sum, t) => sum + t.progress, 0) / phase.tasks.length
      );

      // Keep milestone synced with phase end date after rescheduling
      if (phase.milestone) {
        phase.milestone.date = pEnd;
      }

      rows.push({
        type: "phase",
        id: phase.id,
        title: phase.title,
        startDate: pStart,
        endDate: pEnd,
        durDays: pDur,
        progress: avgProgress,
        collapsed: Boolean(ui.collapsedPhases[phase.id])
      });

      if (!ui.collapsedPhases[phase.id]) {
        phase.tasks.forEach((task) => rows.push({ type: "task", task }));
        if (phase.milestone) {
          rows.push({ type: "milestone", milestone: phase.milestone });
        }
      }
    });

    return rows;
  };

  const buildHeaderTiers = (cfg, pxPerDay) => {
    const months = [];
    const ticks = [];

    for (let i = 0; i < cfg.totalDays; i++) {
      const iso = addDaysIso(cfg.startIso, i);
      const d = parseIso(iso);
      const mKey = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      const last = months[months.length - 1];

      if (!last || last.key !== mKey) {
        months.push({
          key: mKey,
          label: `${FULL_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
          days: 1
        });
      } else {
        last.days += 1;
      }

      const dow = d.getUTCDay();
      ticks.push({
        iso,
        dayNum: String(d.getUTCDate()).padStart(2, "0"),
        shortDay: SHORT_DAYS[dow],
        isWeekend: dow === 0 || dow === 6,
        isToday: iso === todayIso
      });
    }

    const monthsHtml = months.map((m, idx) => {
      const extra = cfg.scale === "week" && idx === 0 && m.days >= 10
        ? '<span class="gantt-timeline__month-meta">2 Weeks</span>'
        : "";
      return `<div class="gantt-timeline__month-cell" style="width:${m.days * pxPerDay}px"><span>${escapeHtml(m.label)}</span>${extra}</div>`;
    }).join("");

    let ticksHtml = "";
    if (cfg.scale === "month") {
      for (let i = 0; i < ticks.length; i += 7) {
        const span = Math.min(7, ticks.length - i);
        const hasToday = ticks.slice(i, i + span).some((t) => t.isToday);
        ticksHtml += `<div class="gantt-timeline__tick${hasToday ? " gantt-timeline__tick--today" : ""}" style="width:${span * pxPerDay}px">${escapeHtml(formatShortDate(ticks[i].iso))}</div>`;
      }
    } else if (cfg.scale === "quarter") {
      months.forEach((m) => {
        ticksHtml += `<div class="gantt-timeline__tick" style="width:${m.days * pxPerDay}px">${escapeHtml(m.label.split(" ")[0])}</div>`;
      });
    } else {
      ticksHtml = ticks.map((t) => {
        const label = cfg.scale === "day" ? `${t.shortDay.slice(0, 2)} ${t.dayNum}` : t.dayNum;
        const todayExtras = t.isToday
          ? '<span class="gantt-timeline__today-badge">TODAY</span><span class="gantt-timeline__today-dot"></span>'
          : "";
        return `<div class="gantt-timeline__tick${t.isWeekend ? " gantt-timeline__tick--weekend" : ""}${t.isToday ? " gantt-timeline__tick--today" : ""}" style="width:${pxPerDay}px">${todayExtras}<span>${label}</span></div>`;
      }).join("");
    }

    const bgColsHtml = ticks.map((t) =>
      `<div class="gantt-timeline__grid-col${t.isWeekend && (cfg.scale === "week" || cfg.scale === "day") ? " gantt-timeline__grid-col--weekend" : ""}" style="width:${pxPerDay}px"></div>`
    ).join("");

    return { monthsHtml, ticksHtml, bgColsHtml };
  };

  const syncToolbarUI = (cfg) => {
    document.querySelectorAll("[data-gantt-scale]").forEach((btn) => {
      const active = btn.dataset.ganttScale === ui.scale;
      btn.classList.toggle("gantt-scale__btn--active", active);
      btn.classList.toggle("fw-semibold", active);
    });

    const rangeLabel = document.getElementById("ganttRangeLabel");
    if (rangeLabel) rangeLabel.textContent = formatRangeHeader(cfg.startIso, cfg.endIso);

    const critBtn = document.getElementById("ganttCriticalBtn");
    const critPill = document.getElementById("ganttCriticalPill");
    if (critBtn && critPill) {
      critBtn.classList.toggle("gantt-critical-btn--active", ui.criticalPath);
      critBtn.setAttribute("aria-pressed", String(ui.criticalPath));
      critPill.textContent = ui.criticalPath ? "Active" : "Off";
    }

    const wbsBtn = document.getElementById("ganttToggleWbsBtn");
    if (wbsBtn) {
      wbsBtn.classList.toggle("gantt-tool-btn--active", ui.wbsCollapsed);
      wbsBtn.setAttribute("aria-pressed", String(ui.wbsCollapsed));
    }

    const fsBtn = document.getElementById("ganttFullscreenBtn");
    if (fsBtn) {
      fsBtn.classList.toggle("gantt-tool-btn--active", ui.fullscreen);
      fsBtn.setAttribute("aria-pressed", String(ui.fullscreen));
      panel.classList.toggle("gantt-panel--fullscreen", ui.fullscreen);
    }
  };

  const applyMobileMode = (mode) => {
    ui.mobileMode = mode;
    panel.classList.remove("gantt-panel--mobile-graph", "gantt-panel--mobile-wbs");
    if (window.innerWidth <= 767) {
      if (mode === "graph") panel.classList.add("gantt-panel--mobile-graph");
      if (mode === "wbs") panel.classList.add("gantt-panel--mobile-wbs");
    }

    document.querySelectorAll("[data-gantt-mobile-mode]").forEach((btn) => {
      const active = btn.dataset.ganttMobileMode === mode;
      btn.classList.toggle("gantt-scale__btn--active", active);
      btn.classList.toggle("fw-semibold", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  };

  // Main Render
  const render = () => {
    const cfg = getWindowConfig();
    syncToolbarUI(cfg);

    const isPhone = window.innerWidth <= 767;
    const wbsWidth = ui.wbsCollapsed ? 0 : isPhone ? 96 : window.innerWidth <= 991 ? 248 : 368;
    const minCanvasW = isPhone ? 720 : 560;
    const availWidth = Math.max(minCanvasW, (splitEl.clientWidth || 1040) - wbsWidth - 2);
    const pxPerDay = Math.max(cfg.minDayWidth, availWidth / cfg.totalDays);
    const totalWidth = cfg.totalDays * pxPerDay;

    const rows = buildRows();
    const rowHeight = 44;
    const tiers = buildHeaderTiers(cfg, pxPerDay);

    const todayOffset = diffDaysIso(cfg.startIso, todayIso);
    const todayVisible = todayOffset >= 0 && todayOffset < cfg.totalDays;
    const todayLeftPx = (todayOffset + 0.5) * pxPerDay;

    const wbsRowsHtml = rows.map((row) => {
      if (row.type === "phase") {
        return `
                    <div class="gantt-wbs__row gantt-wbs__row--phase${row.collapsed ? " gantt-wbs__row--collapsed" : ""}" data-phase-toggle="${escapeHtml(row.id)}">
                        <div class="gantt-wbs__main">
                            <span class="gantt-wbs__chevron d-inline-flex align-items-center justify-content-center" aria-hidden="true">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="6 9 12 15 18 9"/></svg>
                            </span>
                            <span class="gantt-wbs__folder d-inline-flex" aria-hidden="true">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                            </span>
                            <span class="gantt-wbs__phase-name fw-bold" title="${escapeHtml(row.title)}">${escapeHtml(row.title)}</span>
                        </div>
                        <div class="gantt-wbs__date">${escapeHtml(formatShortDate(row.startDate))}</div>
                        <div class="gantt-wbs__date">${escapeHtml(formatShortDate(row.endDate))}</div>
                        <div class="gantt-wbs__dur">${row.durDays}d</div>
                    </div>`;
      }

      if (row.type === "milestone") {
        const ms = row.milestone;
        return `
                    <div class="gantt-wbs__row">
                        <div class="gantt-wbs__main">
                            <span class="gantt-wbs__ms-icon d-inline-flex" aria-hidden="true">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12l4 6-10 13L2 9z"/></svg>
                            </span>
                            <span class="gantt-wbs__ms-title fw-bold" title="${escapeHtml(ms.title)}">${escapeHtml(ms.title)}</span>
                        </div>
                        <div class="gantt-wbs__date">${escapeHtml(formatShortDate(ms.date))}</div>
                        <div class="gantt-wbs__date">${escapeHtml(formatShortDate(ms.date))}</div>
                        <div class="gantt-wbs__dur gantt-wbs__dur--blue">MS</div>
                    </div>`;
      }

      const t = row.task;
      const dur = Math.max(1, diffDaysIso(t.startDate, t.endDate) + 1);
      const isCrit = t.isCritical && ui.criticalPath;
      return `
                <div class="gantt-wbs__row gantt-wbs__row--task${isCrit ? " gantt-wbs__row--critical" : ""}" data-task-nav="${escapeHtml(t.detailsUrl)}">
                    <div class="gantt-wbs__main">
                        <span class="gantt-wbs__id-chip">${escapeHtml(t.taskKey)}</span>
                        <span class="gantt-wbs__task-title" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</span>
                    </div>
                    <div class="gantt-wbs__date">${escapeHtml(formatShortDate(t.startDate))}</div>
                    <div class="gantt-wbs__date">${escapeHtml(formatShortDate(t.endDate))}</div>
                    <div class="gantt-wbs__dur${isCrit ? " gantt-wbs__dur--blue" : ""}">${dur}d</div>
                </div>`;
    }).join("");

    const itemCoords = {};
    const tlRowsHtml = rows.map((row, idx) => {
      const rowY = idx * rowHeight + rowHeight / 2;

      if (row.type === "phase") {
        const leftPx = diffDaysIso(cfg.startIso, row.startDate) * pxPerDay;
        const widthPx = Math.max(pxPerDay, row.durDays * pxPerDay);
        return `
                    <div class="gantt-timeline__row gantt-timeline__row--phase">
                        <div class="gantt-phase-bar" style="left:${leftPx}px;width:${widthPx}px">
                            <div class="gantt-phase-bar__fill" style="width:${Math.max(10, row.progress)}%"></div>
                        </div>
                    </div>`;
      }

      if (row.type === "milestone") {
        const ms = row.milestone;
        const msX = (diffDaysIso(cfg.startIso, ms.date) + 0.5) * pxPerDay;
        itemCoords[ms.id] = {
          left: msX - 8,
          right: msX + 8,
          y: rowY,
          isCritical: ms.isCritical && ui.criticalPath,
          dependsOnKey: ms.dependsOnTaskId ? `task-${ms.dependsOnTaskId}` : null
        };
        return `
                    <div class="gantt-timeline__row">
                        <div class="gantt-milestone" data-ms-title="${escapeHtml(ms.title)}" data-ms-date="${escapeHtml(ms.date)}" style="left:${msX}px">
                            <span class="gantt-milestone__diamond"><span class="gantt-milestone__diamond-inner"></span></span>
                            <span class="gantt-milestone__label">${escapeHtml(ms.shortLabel)}</span>
                        </div>
                    </div>`;
      }

      const t = row.task;
      const dur = Math.max(1, diffDaysIso(t.startDate, t.endDate) + 1);
      const leftPx = diffDaysIso(cfg.startIso, t.startDate) * pxPerDay;
      const widthPx = Math.max(pxPerDay, dur * pxPerDay);
      const isCrit = t.isCritical && ui.criticalPath;

      itemCoords[`task-${t.id}`] = {
        left: leftPx,
        right: leftPx + widthPx,
        y: rowY,
        isCritical: isCrit,
        dependsOnKey: null
      };

      let innerLabel = `<span>${escapeHtml(t.taskKey)}</span>`;
      if (t.visualState === "done") {
        innerLabel = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11.5 14.5 15.5 9.5"/></svg><span>${escapeHtml(t.taskKey)}</span>`;
      } else if (t.visualState === "progress") {
        innerLabel = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg><span>${escapeHtml(t.taskKey)} (${t.progress}%)</span>`;
      }

      const progOverlay = t.visualState === "progress"
        ? `<span class="gantt-bar__progress-bg" style="width:${t.progress}%"></span>`
        : "";
      const avatar = widthPx >= 64
        ? `<span class="gantt-bar__avatar">${escapeHtml(t.AssigneeInitials || t.assigneeInitials)}</span>`
        : "";
      const resizeHandle = canEdit
        ? `<span class="gantt-bar__resize" data-resize-id="${t.id}" title="Drag right edge to resize duration"></span>`
        : "";

      return `
                <div class="gantt-timeline__row${isCrit ? " gantt-timeline__row--critical" : ""}">
                    <div class="gantt-bar gantt-bar--${t.visualState}${isCrit ? " gantt-bar--critical" : ""}${canEdit ? "" : " gantt-bar--readonly"}"
                         data-bar-id="${t.id}"
                         style="left:${leftPx}px;width:${widthPx}px">
                        ${progOverlay}
                        <span class="gantt-bar__content">${innerLabel}</span>
                        ${avatar}
                        ${resizeHandle}
                    </div>
                </div>`;
    }).join("");

    // Build SVG dependency arrows
    const totalBodyHeight = Math.max(rowHeight, rows.length * rowHeight);
    const svgPaths = [];
    Object.keys(itemCoords).forEach((key) => {
      const dst = itemCoords[key];
      if (!dst.dependsOnKey || !itemCoords[dst.dependsOnKey]) return;
      const src = itemCoords[dst.dependsOnKey];
      const crit = ui.criticalPath && (dst.isCritical || src.isCritical);

      const startX = src.right;
      const startY = src.y;
      const endX = dst.left;
      const endY = dst.y;
      const midX = startX + 12;

      const d = endX >= startX + 14
        ? `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`
        : `M ${startX} ${startY} L ${startX + 10} ${startY} L ${startX + 10} ${startY + 20} L ${Math.max(4, endX - 12)} ${startY + 20} L ${Math.max(4, endX - 12)} ${endY} L ${endX} ${endY}`;

      svgPaths.push(
        `<path d="${d}" fill="none" stroke="${crit ? "#0067B8" : "#737373"}" stroke-width="${crit ? "1.8" : "1.2"}"${crit ? "" : ' stroke-dasharray="4 3"'} marker-end="url(#${crit ? "tfArrowCrit" : "tfArrowStd"})" />`
      );
    });

    const svgHtml = `
            <svg class="gantt-timeline__svg" width="${totalWidth}" height="${totalBodyHeight}" viewBox="0 0 ${totalWidth} ${totalBodyHeight}">
                <defs>
                    <marker id="tfArrowCrit" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                        <path d="M0,0 L6,3 L0,6 Z" fill="#0067B8"></path>
                    </marker>
                    <marker id="tfArrowStd" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                        <path d="M0,0 L6,3 L0,6 Z" fill="#737373"></path>
                    </marker>
                </defs>
                ${svgPaths.join("")}
            </svg>`;

    const todayLineHtml = todayVisible
      ? `<div class="gantt-timeline__today-line" style="left:${todayLeftPx}px"></div>`
      : "";

    const emptyHtml = rows.length === 0
      ? '<div class="gantt-timeline__empty">No tasks found for this filter. Click "+ Add Task" to schedule work on the timeline.</div>'
      : "";

    splitEl.innerHTML = `
            <aside class="gantt-wbs${ui.wbsCollapsed ? " gantt-wbs--collapsed" : ""}">
                <div class="gantt-wbs__head">
                    <div class="d-inline-flex align-items-center gap-2">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                            <rect x="3" y="3" width="6" height="6" rx="1"/>
                            <rect x="15" y="15" width="6" height="6" rx="1"/>
                            <path d="M6 9v6a3 3 0 0 0 3 3h6"/>
                        </svg>
                        <span>Task Breakdown / WBS</span>
                    </div>
                    <div class="gantt-wbs__head-cell text-center">Start</div>
                    <div class="gantt-wbs__head-cell text-center">Due</div>
                    <div class="gantt-wbs__head-cell text-center">Dur</div>
                </div>
                <div>${wbsRowsHtml}</div>
            </aside>
            <div class="gantt-timeline" id="ganttTimelineScroll">
                <div class="gantt-timeline__inner" style="width:${totalWidth}px">
                    <div class="gantt-timeline__head">
                        <div class="gantt-timeline__months">${tiers.monthsHtml}</div>
                        <div class="gantt-timeline__ticks">${tiers.ticksHtml}</div>
                    </div>
                    <div class="gantt-timeline__body" style="min-height:${totalBodyHeight}px">
                        <div class="gantt-timeline__grid">${tiers.bgColsHtml}</div>
                        ${todayLineHtml}
                        ${svgHtml}
                        <div class="gantt-timeline__rows">${tlRowsHtml}${emptyHtml}</div>
                    </div>
                </div>
            </div>`;

    geometry = { cfg, pxPerDay, todayLeftPx: todayVisible ? todayLeftPx : null };
  };

  const scrollToToday = (smooth = true) => {
    const scrollEl = document.getElementById("ganttTimelineScroll");
    if (!scrollEl || !geometry || geometry.todayLeftPx === null) return;
    const target = Math.max(0, geometry.todayLeftPx - scrollEl.clientWidth * 0.4);
    scrollEl.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
  };

  // Persist rescheduled task to SQL Server
  const persistReschedule = async (task, origStart, origEnd) => {
    try {
      const res = await fetch(rescheduleUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "RequestVerificationToken": antiForgeryToken
        },
        body: JSON.stringify({
          taskId: task.id,
          startDate: task.startDate,
          dueDate: task.endDate
        })
      });

      if (!res.ok) throw new Error("Reschedule failed");
      task.isUnscheduled = false;
      showToast(`Rescheduled ${task.taskKey} (${formatShortDate(task.startDate)} – ${formatShortDate(task.endDate)})`);
    } catch {
      task.startDate = origStart;
      task.endDate = origEnd;
      render();
      showToast("Unable to save schedule change.");
    }
  };

  // Toolbar Event Listeners
  const filterForm = document.getElementById("ganttFilterForm");
  if (filterForm) {
    filterForm.querySelectorAll("[data-auto-submit]").forEach((sel) => {
      sel.addEventListener("change", () => filterForm.submit());
    });
  }

  document.querySelectorAll("[data-gantt-scale]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.scale = btn.dataset.ganttScale;
      ui.windowOffsetDays = 0;
      render();
    });
  });

  document.getElementById("ganttTodayBtn")?.addEventListener("click", () => {
    ui.windowOffsetDays = 0;
    render();
    scrollToToday(true);
  });

  const shiftRange = (dir) => {
    const step = ui.scale === "quarter" ? 30 : ui.scale === "month" ? 14 : 7;
    ui.windowOffsetDays += dir * step;
    render();
  };
  document.getElementById("ganttPrevRange")?.addEventListener("click", () => shiftRange(-1));
  document.getElementById("ganttNextRange")?.addEventListener("click", () => shiftRange(1));

  document.getElementById("ganttCriticalBtn")?.addEventListener("click", () => {
    ui.criticalPath = !ui.criticalPath;
    render();
  });

  document.getElementById("ganttToggleWbsBtn")?.addEventListener("click", () => {
    ui.wbsCollapsed = !ui.wbsCollapsed;
    render();
  });

  document.getElementById("ganttFullscreenBtn")?.addEventListener("click", () => {
    ui.fullscreen = !ui.fullscreen;
    render();
  });

  document.getElementById("ganttMobileSwitch")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-gantt-mobile-mode]");
    if (!btn) return;
    applyMobileMode(btn.dataset.ganttMobileMode);
    render();
    setTimeout(() => scrollToToday(false), 0);
  });

  // Click, Hover Tooltip & Drag/Resize Interactions
  splitEl.addEventListener("click", (e) => {
    const phaseRow = e.target.closest("[data-phase-toggle]");
    if (phaseRow) {
      const pid = phaseRow.dataset.phaseToggle;
      ui.collapsedPhases[pid] = !ui.collapsedPhases[pid];
      render();
      return;
    }

    const wbsTask = e.target.closest("[data-task-nav]");
    if (wbsTask) {
      window.location.href = wbsTask.dataset.taskNav;
      return;
    }

    const barEl = e.target.closest("[data-bar-id]");
    if (barEl) {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      const task = findTaskById(Number(barEl.dataset.barId));
      if (task?.detailsUrl) window.location.href = task.detailsUrl;
    }
  });

  splitEl.addEventListener("mousemove", (e) => {
    if (interaction) {
      hideTooltip();
      return;
    }

    const bar = e.target.closest("[data-bar-id]");
    if (bar) {
      const t = findTaskById(Number(bar.dataset.barId));
      if (t) {
        const dur = Math.max(1, diffDaysIso(t.startDate, t.endDate) + 1);
        const note = t.isUnscheduled ? " · Drag to set dates" : "";
        showTooltip(
          `<div class="fw-semibold">${escapeHtml(t.taskKey)} · ${escapeHtml(t.title)}</div>` +
          `<div class="gantt-tooltip__meta">${escapeHtml(formatShortDate(t.startDate))} – ${escapeHtml(formatShortDate(t.endDate))} (${dur}d) · ${escapeHtml(t.assigneeName)} · ${t.progress}%${note}</div>`,
          e.clientX,
          e.clientY
        );
        return;
      }
    }

    const ms = e.target.closest(".gantt-milestone");
    if (ms) {
      showTooltip(
        `<div class="fw-semibold">Milestone · ${escapeHtml(ms.dataset.msTitle)}</div>` +
        `<div class="gantt-tooltip__meta">Target: ${escapeHtml(formatShortDate(ms.dataset.msDate))}</div>`,
        e.clientX,
        e.clientY
      );
      return;
    }

    hideTooltip();
  });

  splitEl.addEventListener("mouseleave", hideTooltip);

  splitEl.addEventListener("mousedown", (e) => {
    if (!canEdit || e.button !== 0 || !geometry) return;
    const resizeHandle = e.target.closest("[data-resize-id]");
    const barEl = e.target.closest("[data-bar-id]");
    if (!barEl) return;

    const task = findTaskById(Number(barEl.dataset.barId));
    if (!task) return;

    e.preventDefault();
    interaction = {
      mode: resizeHandle ? "resize" : "move",
      task,
      barEl,
      startX: e.clientX,
      origStart: task.startDate,
      origEnd: task.endDate,
      origLeft: parseFloat(barEl.style.left) || 0,
      origWidth: parseFloat(barEl.style.width) || geometry.pxPerDay,
      pxPerDay: geometry.pxPerDay,
      moved: false
    };
    barEl.classList.add("gantt-bar--dragging");
  });

  document.addEventListener("mousemove", (e) => {
    if (!interaction) return;
    const dx = e.clientX - interaction.startX;
    if (Math.abs(dx) > 4) interaction.moved = true;
    const deltaDays = Math.round(dx / interaction.pxPerDay);

    if (interaction.mode === "move") {
      interaction.barEl.style.left = `${interaction.origLeft + deltaDays * interaction.pxPerDay}px`;
    } else {
      const nextW = Math.max(interaction.pxPerDay, interaction.origWidth + deltaDays * interaction.pxPerDay);
      interaction.barEl.style.width = `${nextW}px`;
    }
  });

  document.addEventListener("mouseup", async (e) => {
    if (!interaction) return;
    const act = interaction;
    interaction = null;
    act.barEl.classList.remove("gantt-bar--dragging");

    if (!act.moved) return;
    suppressNextClick = true;

    const deltaDays = Math.round((e.clientX - act.startX) / act.pxPerDay);
    if (deltaDays === 0) {
      render();
      return;
    }

    if (act.mode === "move") {
      act.task.startDate = addDaysIso(act.origStart, deltaDays);
      act.task.endDate = addDaysIso(act.origEnd, deltaDays);
    } else {
      const candidateEnd = addDaysIso(act.origEnd, deltaDays);
      if (diffDaysIso(act.task.startDate, candidateEnd) >= 0) {
        act.task.endDate = candidateEnd;
      }
    }

    render();
    await persistReschedule(act.task, act.origStart, act.origEnd);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ui.fullscreen) {
      ui.fullscreen = false;
      render();
    }
  });

  window.addEventListener("resize", () => {
    applyMobileMode(window.innerWidth <= 767 ? ui.mobileMode : "split");
    render();
  });

  // Initial render
  applyMobileMode(ui.mobileMode);
  render();
  setTimeout(() => scrollToToday(false), 50);
});