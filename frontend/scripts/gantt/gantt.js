/* ==========================================================================
   Gantt Chart Timeline Page Logic (Image 3) — TaskFlow Precision
   ========================================================================== */
(function () {
  "use strict";

  var Core = window.TaskFlowCore;
  if (!Core) return;

  var ganttGeometry = null;
  var ganttInteraction = null;
  var suppressNextGanttClick = false;

  /* ========================================================================
     Window & Row Calculation
     ======================================================================== */
  function getGanttWindowConfig() {
    var g = Core.getState().gantt;
    var scale = g.scale || "week";
    var offset = g.windowOffsetDays || 0;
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

    var startIso = Core.addDaysIso(baseStart, offset);
    var endIso = Core.addDaysIso(startIso, totalDays - 1);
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
      return { cls: "gantt-bar--done", progress: 100 };
    }
    if (task.ganttVisual === "progress" || task.status === "in-progress") {
      if (task.ganttVisual === "planned" && task.ganttProgress === 0) {
        return { cls: "gantt-bar--planned", progress: 0 };
      }
      var pct =
        task.ganttProgress > 0
          ? task.ganttProgress
          : task.subtasksTotal > 0
            ? Math.round((task.subtasksDone / task.subtasksTotal) * 100)
            : 50;
      return { cls: "gantt-bar--progress", progress: Math.min(99, Math.max(10, pct)) };
    }
    return { cls: "gantt-bar--planned", progress: 0 };
  }

  function buildGanttRows() {
    var state = Core.getState();
    var assigneeFilter = state.gantt.assignee || "All";
    var rows = [];

    Core.PHASES.forEach(function (phase) {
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

      var phaseMilestones = Core.DEFAULT_MILESTONES.filter(function (ms) {
        if (ms.phaseId !== phase.id) return false;
        if (assigneeFilter !== "All" && ms.assigneeId !== assigneeFilter) return false;
        return true;
      });

      if (assigneeFilter !== "All" && phaseTasks.length === 0 && phaseMilestones.length === 0) {
        return;
      }

      var startDates = [];
      var endDates = [];
      var progressSum = 0;

      phaseTasks.forEach(function (t) {
        startDates.push(t.startDate);
        endDates.push(t.endDate);
        progressSum += getTaskGanttAppearance(t).progress;
      });
      phaseMilestones.forEach(function (ms) {
        startDates.push(ms.date);
        endDates.push(ms.date);
      });

      startDates.sort();
      endDates.sort();

      var pStart = startDates[0] || "2025-10-14";
      var pEnd = endDates[endDates.length - 1] || pStart;
      var pDur = Math.max(1, Core.diffDaysIso(pStart, pEnd) + 1);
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
          rows.push({ type: "task", id: t.id, task: t });
        });
        phaseMilestones.forEach(function (ms) {
          rows.push({ type: "milestone", id: ms.id, milestone: ms });
        });
      }
    });

    return rows;
  }

  /* ========================================================================
     Toolbar & Header Tier Builders
     ======================================================================== */
  function renderGanttToolbarUI() {
    var g = Core.getState().gantt;
    var scaleBtns = document.querySelectorAll("[data-gantt-scale]");
    for (var i = 0; i < scaleBtns.length; i++) {
      var btn = scaleBtns[i];
      btn.classList.toggle("gantt-scale__btn--active", btn.getAttribute("data-gantt-scale") === g.scale);
    }

    var cfg = getGanttWindowConfig();
    var rangeLabel = document.getElementById("gantt-range-label");
    if (rangeLabel) {
      rangeLabel.textContent = Core.formatRangeHeader(cfg.startIso, cfg.endIso);
    }

    var assVal = document.getElementById("gantt-assignee-val");
    if (assVal) {
      assVal.textContent =
        g.assignee === "All" ? "All" : Core.TEAM_MEMBERS[g.assignee] || g.assignee;
    }

    var critBtn = document.getElementById("gantt-critical-btn");
    var critPill = document.getElementById("gantt-critical-pill");
    if (critBtn && critPill) {
      var active = !!g.criticalPath;
      critBtn.classList.toggle("gantt-critical-btn--active", active);
      critBtn.setAttribute("aria-pressed", active ? "true" : "false");
      critPill.textContent = active ? "Active" : "Off";
    }

    var wbsBtn = document.getElementById("gantt-toggle-wbs");
    if (wbsBtn) {
      wbsBtn.classList.toggle("gantt-tool-btn--active", !!g.wbsCollapsed);
      wbsBtn.setAttribute("aria-pressed", g.wbsCollapsed ? "true" : "false");
    }

    var fsBtn = document.getElementById("gantt-fullscreen-btn");
    var panel = document.getElementById("panel-gantt");
    if (fsBtn && panel) {
      fsBtn.classList.toggle("gantt-tool-btn--active", !!g.fullscreen);
      fsBtn.setAttribute("aria-pressed", g.fullscreen ? "true" : "false");
      panel.classList.toggle("gantt-panel--fullscreen", !!g.fullscreen);
    }
  }

  function buildHeaderTiers(cfg, pxPerDay) {
    var months = [];
    var ticks = [];

    for (var i = 0; i < cfg.totalDays; i++) {
      var iso = Core.addDaysIso(cfg.startIso, i);
      var d = Core.parseIso(iso);
      var mKey = d.getUTCFullYear() + "-" + d.getUTCMonth();
      var lastMonth = months[months.length - 1];
      if (!lastMonth || lastMonth.key !== mKey) {
        months.push({
          key: mKey,
          label: Core.FULL_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear(),
          days: 1
        });
      } else {
        lastMonth.days += 1;
      }

      var dow = d.getUTCDay();
      ticks.push({
        iso: iso,
        dayNum: String(d.getUTCDate()).padStart(2, "0"),
        shortDay: Core.SHORT_DAYS[dow],
        isWeekend: dow === 0 || dow === 6,
        isToday: iso === Core.TODAY_ISO
      });
    }

    var monthsHtml = months
      .map(function (m, idx) {
        var w = m.days * pxPerDay;
        var extra =
          cfg.scale === "week" && idx === 0 && m.days >= 10
            ? '<span class="gantt-timeline__month-meta">2 Weeks</span>'
            : "";
        return (
          '<div class="gantt-timeline__month-cell" style="width:' +
          w +
          'px">' +
          "<span>" +
          Core.escapeHtml(m.label) +
          "</span>" +
          extra +
          "</div>"
        );
      })
      .join("");

    var ticksHtml = "";
    if (cfg.scale === "month") {
      for (var wStart = 0; wStart < ticks.length; wStart += 7) {
        var span = Math.min(7, ticks.length - wStart);
        var hasToday = ticks.slice(wStart, wStart + span).some(function (t) { return t.isToday; });
        ticksHtml +=
          '<div class="gantt-timeline__tick' +
          (hasToday ? " gantt-timeline__tick--today" : "") +
          '" style="width:' +
          span * pxPerDay +
          'px">' +
          Core.escapeHtml(Core.formatShortDate(ticks[wStart].iso)) +
          "</div>";
      }
    } else if (cfg.scale === "quarter") {
      months.forEach(function (m) {
        ticksHtml +=
          '<div class="gantt-timeline__tick" style="width:' +
          m.days * pxPerDay +
          'px">' +
          Core.escapeHtml(m.label.split(" ")[0]) +
          "</div>";
      });
    } else {
      ticksHtml = ticks
        .map(function (t) {
          var label = cfg.scale === "day" ? t.shortDay.slice(0, 2) + " " + t.dayNum : t.dayNum;
          var todayExtras = t.isToday
            ? '<span class="gantt-timeline__today-badge">TODAY</span><span class="gantt-timeline__today-dot"></span>'
            : "";
          return (
            '<div class="gantt-timeline__tick' +
            (t.isWeekend ? " gantt-timeline__tick--weekend" : "") +
            (t.isToday ? " gantt-timeline__tick--today" : "") +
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
          '<div class="gantt-timeline__grid-col' +
          (t.isWeekend && (cfg.scale === "week" || cfg.scale === "day") ? " gantt-timeline__grid-col--weekend" : "") +
          '" style="width:' +
          pxPerDay +
          'px"></div>'
        );
      })
      .join("");

    return { monthsHtml: monthsHtml, ticksHtml: ticksHtml, bgColsHtml: bgColsHtml };
  }

  /* ========================================================================
     Gantt Main Renderer
     ======================================================================== */
  function renderGantt() {
    var splitEl = document.getElementById("gantt-split");
    if (!splitEl) return;

    var state = Core.getState();
    renderGanttToolbarUI();

    var cfg = getGanttWindowConfig();
    var isPhone = window.innerWidth <= 767;
    var wbsWidth = state.gantt.wbsCollapsed ? 0 : isPhone ? 98 : window.innerWidth <= 960 ? 248 : 368;
    var minCanvasW = isPhone ? 760 : 540;
    var availWidth = Math.max(minCanvasW, (splitEl.clientWidth || 1040) - wbsWidth - 2);
    var pxPerDay = Math.max(cfg.minDayWidth, availWidth / cfg.totalDays);
    var totalWidth = cfg.totalDays * pxPerDay;

    var rows = buildGanttRows();
    var rowHeight = 44;
    var headerTiers = buildHeaderTiers(cfg, pxPerDay);

    var todayOffset = Core.diffDaysIso(cfg.startIso, Core.TODAY_ISO);
    var todayVisible = todayOffset >= 0 && todayOffset < cfg.totalDays;
    var todayLeftPx = (todayOffset + 0.5) * pxPerDay;

    var wbsRowsHtml = rows
      .map(function (row) {
        if (row.type === "phase") {
          return (
            '<div class="gantt-wbs__row gantt-wbs__row--phase' +
            (row.collapsed ? " gantt-wbs__row--collapsed" : "") +
            '" data-phase-toggle="' +
            Core.escapeHtml(row.id) +
            '">' +
            '<div class="gantt-wbs__main">' +
            '<span class="gantt-wbs__chevron" aria-hidden="true">' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>' +
            "</span>" +
            '<span class="gantt-wbs__folder-icon" aria-hidden="true">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>' +
            "</span>" +
            '<span class="gantt-wbs__phase-name" title="' +
            Core.escapeHtml(row.title) +
            '">' +
            Core.escapeHtml(row.title) +
            "</span>" +
            "</div>" +
            '<div class="gantt-wbs__date tabular-nums">' +
            Core.escapeHtml(Core.formatShortDate(row.startDate)) +
            "</div>" +
            '<div class="gantt-wbs__date tabular-nums">' +
            Core.escapeHtml(Core.formatShortDate(row.endDate)) +
            "</div>" +
            '<div class="gantt-wbs__dur tabular-nums">' +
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
            '<div class="gantt-wbs__row gantt-wbs__row--milestone">' +
            '<div class="gantt-wbs__main">' +
            '<span class="gantt-wbs__ms-icon" aria-hidden="true">' +
            msIcon +
            "</span>" +
            '<span class="gantt-wbs__ms-title" title="' +
            Core.escapeHtml(ms.title) +
            '">' +
            Core.escapeHtml(ms.title) +
            "</span>" +
            "</div>" +
            '<div class="gantt-wbs__date tabular-nums">' +
            Core.escapeHtml(Core.formatShortDate(ms.date)) +
            "</div>" +
            '<div class="gantt-wbs__date tabular-nums">' +
            Core.escapeHtml(Core.formatShortDate(ms.date)) +
            "</div>" +
            '<div class="gantt-wbs__dur gantt-wbs__dur--blue">MS</div>' +
            "</div>"
          );
        }

        var t = row.task;
        var dur = Math.max(1, Core.diffDaysIso(t.startDate, t.endDate));
        var isCrit = !!(t.critical && state.gantt.criticalPath);
        return (
          '<div class="gantt-wbs__row gantt-wbs__row--task' +
          (isCrit ? " gantt-wbs__row--critical" : "") +
          '" data-gantt-task-id="' +
          Core.escapeHtml(t.id) +
          '">' +
          '<div class="gantt-wbs__main">' +
          '<span class="gantt-wbs__id-chip">' +
          Core.escapeHtml(t.id) +
          "</span>" +
          '<span class="gantt-wbs__task-title" title="' +
          Core.escapeHtml(t.title) +
          '">' +
          Core.escapeHtml(t.title) +
          "</span>" +
          "</div>" +
          '<div class="gantt-wbs__date tabular-nums">' +
          Core.escapeHtml(Core.formatShortDate(t.startDate)) +
          "</div>" +
          '<div class="gantt-wbs__date tabular-nums">' +
          Core.escapeHtml(Core.formatShortDate(t.endDate)) +
          "</div>" +
          '<div class="gantt-wbs__dur tabular-nums' +
          (isCrit ? " gantt-wbs__dur--blue" : "") +
          '">' +
          dur +
          "d</div>" +
          "</div>"
        );
      })
      .join("");

    var itemCoords = {};
    var tlRowsHtml = rows
      .map(function (row, rowIndex) {
        var rowY = rowIndex * rowHeight + rowHeight / 2;

        if (row.type === "phase") {
          var pLeft = Core.diffDaysIso(cfg.startIso, row.startDate) * pxPerDay;
          var pWidth = Math.max(pxPerDay, row.durDays * pxPerDay);
          return (
            '<div class="gantt-timeline__row gantt-timeline__row--phase">' +
            '<div class="gantt-phase-bar" style="left:' +
            pLeft +
            "px;width:" +
            pWidth +
            'px">' +
            '<div class="gantt-phase-bar__fill" style="width:' +
            Math.max(10, row.progress) +
            '%"></div>' +
            "</div>" +
            "</div>"
          );
        }

        if (row.type === "milestone") {
          var ms = row.milestone;
          var msX = (Core.diffDaysIso(cfg.startIso, ms.date) + 0.5) * pxPerDay;
          itemCoords[ms.id] = {
            left: msX - 9,
            right: msX + 9,
            y: rowY,
            critical: !!(ms.critical && state.gantt.criticalPath),
            dependsOn: ms.dependsOn
          };

          var msLabelHtml = ms.shortLabel
            ? '<span class="gantt-milestone__label">' + Core.escapeHtml(ms.shortLabel) + "</span>"
            : "";

          return (
            '<div class="gantt-timeline__row">' +
            '<div class="gantt-milestone" data-gantt-ms-id="' +
            Core.escapeHtml(ms.id) +
            '" style="left:' +
            msX +
            'px">' +
            '<span class="gantt-milestone__diamond"><span class="gantt-milestone__diamond-inner"></span></span>' +
            msLabelHtml +
            "</div>" +
            "</div>"
          );
        }

        var t = row.task;
        var dur = Math.max(1, Core.diffDaysIso(t.startDate, t.endDate));
        var leftPx = Core.diffDaysIso(cfg.startIso, t.startDate) * pxPerDay;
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
        if (app.cls === "gantt-bar--done") {
          if (t.id === "CLD-1002") {
            innerLabel = "100% Done";
          } else {
            innerLabel =
              '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="9 12 11.5 14.5 15.5 9.5"></polyline></svg><span>' +
              Core.escapeHtml(t.id) +
              "</span>";
          }
        } else if (app.cls === "gantt-bar--progress") {
          innerLabel =
            '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><span>' +
            Core.escapeHtml(t.id) +
            " (" +
            app.progress +
            "%)</span>";
        } else {
          innerLabel = "<span>" + Core.escapeHtml(t.ganttBarText || t.id) + "</span>";
        }

        var trailingHtml =
          t.ganttTrailing && t.status === "done"
            ? '<span class="gantt-bar__trailing" style="left:' +
              (leftPx + widthPx + 6) +
              'px">' +
              Core.escapeHtml(t.ganttTrailing) +
              "</span>"
            : "";

        var progBgHtml =
          app.cls === "gantt-bar--progress"
            ? '<span class="gantt-bar__progress-bg" style="width:' + app.progress + '%"></span>'
            : "";

        var avatarHtml =
          widthPx >= 64
            ? '<span class="gantt-bar__avatar">' + Core.escapeHtml(t.assigneeId) + "</span>"
            : "";

        return (
          '<div class="gantt-timeline__row' +
          (isCrit ? " gantt-timeline__row--critical" : "") +
          '">' +
          '<div class="gantt-bar ' +
          app.cls +
          (isCrit ? " gantt-bar--critical" : "") +
          '" data-gantt-bar-id="' +
          Core.escapeHtml(t.id) +
          '" style="left:' +
          leftPx +
          "px;width:" +
          widthPx +
          'px">' +
          progBgHtml +
          '<span class="gantt-bar__content">' +
          innerLabel +
          "</span>" +
          avatarHtml +
          '<span class="gantt-bar__resize" data-gantt-resize="' +
          Core.escapeHtml(t.id) +
          '" title="Drag right edge to resize duration"></span>' +
          "</div>" +
          trailingHtml +
          "</div>"
        );
      })
      .join("");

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
        dStr = "M " + startX + " " + startY + " L " + midX + " " + startY + " L " + midX + " " + endY + " L " + endX + " " + endY;
      } else {
        var dropY = startY + (endY > startY ? 20 : -20);
        var backX = Math.max(4, endX - 12);
        dStr =
          "M " + startX + " " + startY +
          " L " + (startX + 10) + " " + startY +
          " L " + (startX + 10) + " " + dropY +
          " L " + backX + " " + dropY +
          " L " + backX + " " + endY +
          " L " + endX + " " + endY;
      }

      svgPaths.push(
        '<path d="' +
          dStr +
          '" fill="none" stroke="' +
          (isCritPath ? "#0060ab" : "#7e7576") +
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
      '<svg class="gantt-timeline__svg" width="' +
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
      '<path d="M0,0 L6,3 L0,6 Z" fill="#0060ab"></path>' +
      "</marker>" +
      '<marker id="tf-arrow-std" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">' +
      '<path d="M0,0 L6,3 L0,6 Z" fill="#7e7576"></path>' +
      "</marker>" +
      "</defs>" +
      svgPaths.join("") +
      "</svg>";

    var todayLineHtml = todayVisible
      ? '<div class="gantt-timeline__today-line" style="left:' + todayLeftPx + 'px"></div>'
      : "";

    var emptyMsgHtml =
      rows.length === 0
        ? '<div class="gantt-timeline__empty">No scheduled tasks match this assignee filter.</div>'
        : "";

    splitEl.innerHTML =
      '<aside class="gantt-wbs' +
      (state.gantt.wbsCollapsed ? " gantt-wbs--collapsed" : "") +
      '">' +
      '<div class="gantt-wbs__head">' +
      '<div class="gantt-wbs__head-title">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="3" width="6" height="6" rx="1"></rect>' +
      '<rect x="15" y="15" width="6" height="6" rx="1"></rect>' +
      '<path d="M6 9v6a3 3 0 0 0 3 3h6"></path>' +
      "</svg>" +
      "<span>TASK BREAKDOWN / WBS</span>" +
      "</div>" +
      '<div class="gantt-wbs__head-cell">START</div>' +
      '<div class="gantt-wbs__head-cell">DUE</div>' +
      '<div class="gantt-wbs__head-cell">DUR</div>' +
      "</div>" +
      '<div class="gantt-wbs__body">' +
      wbsRowsHtml +
      "</div>" +
      "</aside>" +
      '<div class="gantt-timeline" id="gantt-timeline-scroll">' +
      '<div class="gantt-timeline__inner" style="width:' +
      totalWidth +
      'px">' +
      '<div class="gantt-timeline__head">' +
      '<div class="gantt-timeline__months">' +
      headerTiers.monthsHtml +
      "</div>" +
      '<div class="gantt-timeline__ticks">' +
      headerTiers.ticksHtml +
      "</div>" +
      "</div>" +
      '<div class="gantt-timeline__body" style="min-height:' +
      totalBodyHeight +
      'px">' +
      '<div class="gantt-timeline__grid">' +
      headerTiers.bgColsHtml +
      "</div>" +
      todayLineHtml +
      svgHtml +
      '<div class="gantt-timeline__rows">' +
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
    var target = Math.max(0, ganttGeometry.todayLeftPx - scrollEl.clientWidth * 0.42);
    scrollEl.scrollTo({ left: target, behavior: "smooth" });
  }

  /* ========================================================================
     Gantt Event Bindings
     ======================================================================== */
  function bindGanttInteractions() {
    var panel = document.getElementById("panel-gantt");
    if (!panel) return;

    panel.addEventListener("click", function (e) {
      var scaleBtn = e.target.closest("[data-gantt-scale]");
      if (scaleBtn) {
        var state = Core.getState();
        state.gantt.scale = scaleBtn.getAttribute("data-gantt-scale");
        state.gantt.windowOffsetDays = 0;
        Core.saveState();
        renderGantt();
        return;
      }

      var phaseRow = e.target.closest("[data-phase-toggle]");
      if (phaseRow) {
        var st = Core.getState();
        var pid = phaseRow.getAttribute("data-phase-toggle");
        st.gantt.collapsedPhases[pid] = !st.gantt.collapsedPhases[pid];
        Core.saveState();
        renderGantt();
        return;
      }

      var wbsTask = e.target.closest("[data-gantt-task-id]");
      if (wbsTask) {
        var tid = wbsTask.getAttribute("data-gantt-task-id");
        if (tid) Core.openTaskDetail(tid);
        return;
      }

      var barEl = e.target.closest("[data-gantt-bar-id]");
      if (barEl) {
        if (suppressNextGanttClick) {
          suppressNextGanttClick = false;
          return;
        }
        var bid = barEl.getAttribute("data-gantt-bar-id");
        if (bid) Core.openTaskDetail(bid);
      }
    });

    var todayBtn = document.getElementById("gantt-today-btn");
    if (todayBtn) {
      todayBtn.addEventListener("click", function () {
        Core.getState().gantt.windowOffsetDays = 0;
        Core.saveState();
        renderGantt();
        scrollGanttToToday();
      });
    }

    var prevBtn = document.getElementById("gantt-prev-range");
    var nextBtn = document.getElementById("gantt-next-range");
    function shiftRange(dir) {
      var g = Core.getState().gantt;
      var step = g.scale === "quarter" ? 30 : g.scale === "month" ? 14 : 7;
      g.windowOffsetDays = (g.windowOffsetDays || 0) + dir * step;
      Core.saveState();
      renderGantt();
    }
    if (prevBtn) prevBtn.addEventListener("click", function () { shiftRange(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { shiftRange(1); });

    var gAssDrop = document.getElementById("gantt-filter-assignee");
    if (gAssDrop) {
      var gTrigger = gAssDrop.querySelector(".tf-filter-btn");
      var gMenu = gAssDrop.querySelector(".dropdown-tf__menu");
      gTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = gMenu.hidden;
        Core.closeAllPopovers(willOpen ? gMenu : null);
        gMenu.hidden = !willOpen;
        gTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
      gMenu.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-gantt-assignee]");
        if (!opt) return;
        Core.getState().gantt.assignee = opt.getAttribute("data-gantt-assignee");
        Core.closeAllPopovers();
        Core.saveState();
        renderGantt();
      });
    }

    var critBtn = document.getElementById("gantt-critical-btn");
    if (critBtn) {
      critBtn.addEventListener("click", function () {
        var g = Core.getState().gantt;
        g.criticalPath = !g.criticalPath;
        Core.saveState();
        renderGantt();
      });
    }

    var wbsBtn = document.getElementById("gantt-toggle-wbs");
    if (wbsBtn) {
      wbsBtn.addEventListener("click", function () {
        var g = Core.getState().gantt;
        g.wbsCollapsed = !g.wbsCollapsed;
        Core.saveState();
        renderGantt();
      });
    }

    var fsBtn = document.getElementById("gantt-fullscreen-btn");
    if (fsBtn) {
      fsBtn.addEventListener("click", function () {
        var g = Core.getState().gantt;
        g.fullscreen = !g.fullscreen;
        Core.saveState();
        renderGantt();
      });
    }

    var gAddBtn = document.getElementById("gantt-add-task-btn");
    if (gAddBtn) {
      gAddBtn.addEventListener("click", function () {
        Core.openModal({ status: "todo" });
      });
    }

    var splitEl = document.getElementById("gantt-split");
    if (splitEl) {
      splitEl.addEventListener("mousemove", function (e) {
        if (ganttInteraction) {
          Core.hideTooltip();
          return;
        }
        var bar = e.target.closest("[data-gantt-bar-id]");
        if (bar) {
          var id = bar.getAttribute("data-gantt-bar-id");
          var t = Core.getState().tasks.find(function (item) { return item.id === id; });
          if (t) {
            var dur = Math.max(1, Core.diffDaysIso(t.startDate, t.endDate));
            var app = getTaskGanttAppearance(t);
            Core.showTooltip(
              '<div class="tooltip-tf__title">' + Core.escapeHtml(t.id + " · " + t.title) + "</div>" +
              '<div class="tooltip-tf__meta">' +
              Core.escapeHtml(Core.formatShortDate(t.startDate) + " – " + Core.formatShortDate(t.endDate) + " (" + dur + "d)") +
              " · " + Core.escapeHtml(Core.TEAM_MEMBERS[t.assigneeId] || t.assigneeId) +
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
          var ms = Core.DEFAULT_MILESTONES.find(function (m) { return m.id === mid; });
          if (ms) {
            Core.showTooltip(
              '<div class="tooltip-tf__title">Milestone · ' + Core.escapeHtml(ms.title) + "</div>" +
              '<div class="tooltip-tf__meta">Target Date: ' + Core.escapeHtml(Core.formatShortDate(ms.date)) + "</div>",
              e.clientX,
              e.clientY
            );
            return;
          }
        }
        Core.hideTooltip();
      });

      splitEl.addEventListener("mouseleave", Core.hideTooltip);

      splitEl.addEventListener("mousedown", function (e) {
        if (e.button !== 0 || !ganttGeometry) return;
        var resizeHandle = e.target.closest("[data-gantt-resize]");
        var barEl = e.target.closest("[data-gantt-bar-id]");
        if (!barEl) return;

        var taskId = barEl.getAttribute("data-gantt-bar-id");
        var task = Core.getState().tasks.find(function (t) { return t.id === taskId; });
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
        barEl.classList.add("gantt-bar--dragging");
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
      act.barEl.classList.remove("gantt-bar--dragging");

      if (!act.moved) return;
      suppressNextGanttClick = true;

      var dx = e.clientX - act.startX;
      var deltaDays = Math.round(dx / act.pxPerDay);
      if (deltaDays === 0) {
        renderGantt();
        return;
      }

      var task = Core.getState().tasks.find(function (t) { return t.id === act.taskId; });
      if (task) {
        if (act.mode === "move") {
          task.startDate = Core.addDaysIso(act.origStart, deltaDays);
          task.endDate = Core.addDaysIso(act.origEnd, deltaDays);
        } else {
          var candEnd = Core.addDaysIso(act.origEnd, deltaDays);
          if (Core.diffDaysIso(task.startDate, candEnd) >= 1) {
            task.endDate = candEnd;
          }
        }
        task.dueLabel = Core.formatShortDate(task.endDate);
        if (task.ganttTrailing) {
          task.ganttTrailing = task.id + " (" + Math.max(1, Core.diffDaysIso(task.startDate, task.endDate)) + "d)";
        }
        Core.saveState();
        renderGantt();
        Core.showToast("Rescheduled " + task.id + " (" + Core.formatShortDate(task.startDate) + " – " + Core.formatShortDate(task.endDate) + ")");
      }
    });
  }

  Core.registerRenderer("gantt", renderGantt);
  Core.registerEscapeHandler(function () {
    var g = Core.getState().gantt;
    if (g.fullscreen) {
      g.fullscreen = false;
      Core.saveState();
      renderGantt();
      return true;
    }
    return false;
  });

  window.TaskFlowGantt = {
    render: renderGantt,
    scrollToToday: scrollGanttToToday
  };

  document.addEventListener("DOMContentLoaded", function () {
    bindGanttInteractions();
  });
})();
