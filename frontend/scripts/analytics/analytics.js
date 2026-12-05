/* ==========================================================================
   Analytics Dashboard Page Logic (Image 4) — TaskFlow Precision
   ========================================================================== */
(function () {
  "use strict";

  var Core = window.TaskFlowCore;
  if (!Core) return;

  var analyticsHoverStatus = null;

  /* ========================================================================
     Metrics Aggregation
     ======================================================================== */
  function computeAnalyticsData() {
    var state = Core.getState();
    var counts = {
      done: Core.ANALYTICS_ARCHIVE_BASE.done,
      "in-progress": Core.ANALYTICS_ARCHIVE_BASE["in-progress"],
      "in-review": Core.ANALYTICS_ARCHIVE_BASE["in-review"],
      todo: Core.ANALYTICS_ARCHIVE_BASE.todo
    };
    var overdueCount = Core.ANALYTICS_ARCHIVE_BASE.overdue;
    var criticalBlockers = Core.ANALYTICS_ARCHIVE_BASE.criticalBlockers;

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

    var members = Core.ANALYTICS_MEMBERS.map(function (m) {
      var done = m.baseDone;
      var prog = m.baseProg;
      var blk = m.baseBlk;
      state.tasks.forEach(function (t) {
        if (t.assigneeId !== m.id) return;
        if (t.status === "done") done += 1;
        else if (t.overdue) blk += 1;
        else prog += 1;
      });
      return {
        id: m.id,
        name: m.name,
        role: m.role,
        done: done,
        prog: prog,
        blk: blk,
        total: done + prog + blk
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

  /* ========================================================================
     SVG Donut Chart Builder
     ======================================================================== */
  function buildDonutSvg(data) {
    var r = 74;
    var c = 2 * Math.PI * r;
    var segments = [
      { key: "done", label: "Completed", color: "#1b1b1b", value: data.counts.done },
      { key: "in-progress", label: "In Progress", color: "#0060ab", value: data.counts["in-progress"] },
      { key: "in-review", label: "In Review", color: "#b45309", value: data.counts["in-review"] },
      { key: "todo", label: "To Do", color: "#dbdad9", value: data.counts.todo }
    ];

    var offset = 0;
    var circles = segments
      .map(function (seg) {
        if (seg.value <= 0 || data.total <= 0) return "";
        var segLen = (seg.value / data.total) * c;
        var isDimmed = analyticsHoverStatus && analyticsHoverStatus !== seg.key;
        var sw = analyticsHoverStatus === seg.key ? 26 : 23;
        var html =
          '<circle class="analytics-donut__slice" cx="100" cy="100" r="' +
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
      '<svg class="analytics-donut__svg" viewBox="0 0 200 200" aria-label="Tasks by status donut chart">' +
      '<circle cx="100" cy="100" r="' + r + '" fill="none" stroke="#efeded" stroke-width="23" />' +
      circles +
      '<text x="100" y="96" text-anchor="middle" class="analytics-donut__center-val tabular-nums">' +
      centerVal +
      "</text>" +
      '<text x="100" y="114" text-anchor="middle" class="analytics-donut__center-lbl">' +
      Core.escapeHtml(centerLbl) +
      "</text>" +
      "</svg>"
    );
  }

  /* ========================================================================
     SVG Line Progress Chart Builder
     ======================================================================== */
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
        { label: "Wk 1 (Oct 1\u20137)", xRatio: 0.06, actual: 6, ideal: 15 },
        { label: "Wk 2 (Oct 8\u201314)", xRatio: 0.35, actual: 11, ideal: 17 },
        { label: "Wk 3 (Oct 15\u201321)", xRatio: 0.65, actual: 13, ideal: 17 },
        { label: "Wk 4 (Oct 22\u201328)", xRatio: 0.94, actual: wk4Actual, ideal: 19, isToday: true }
      ];
    } else if (mode === "daily") {
      yMax = 10;
      ySteps = [0, 2, 4, 6, 8, 10];
      var dailyVals = [2, 3, 2, 4, 3, 5, 4, 6, 4, 5, Math.max(2, data.counts.done - 38)];
      var dailyDates = [
        "Oct 14", "Oct 15", "Oct 16", "Oct 17", "Oct 18",
        "Oct 19", "Oct 20", "Oct 21", "Oct 22", "Oct 23", "Oct 24"
      ];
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
          '<line x1="' + padL + '" y1="' + yy + '" x2="' + (w - padR) + '" y2="' + yy + '" stroke="' + (yv === 0 ? "#cfc4c5" : "#efeded") + '" stroke-width="1" />' +
          '<text x="' + (padL - 8) + '" y="' + (yy + 4) + '" text-anchor="end" fill="#7e7576" font-size="10.5" font-weight="500">' + yv + "</text>"
        );
      })
      .join("");

    var scopeHtml = "";
    if (showScopeLine) {
      var sy = yPos(data.total);
      scopeHtml =
        '<line x1="' + padL + '" y1="' + sy + '" x2="' + (w - padR) + '" y2="' + sy + '" stroke="#cfc4c5" stroke-width="1.2" stroke-dasharray="4 4" />' +
        '<text x="' + (w - padR - 4) + '" y="' + (sy - 5) + '" text-anchor="end" fill="#7e7576" font-size="10.5" font-weight="600">Total Scope: ' + data.total + "</text>";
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
        '" stroke="#0060ab" stroke-width="2" stroke-dasharray="4 4" />';
    }

    var calloutsHtml = "";
    points.forEach(function (p) {
      var px = xPos(p.xRatio);
      var py = yPos(p.actual);
      if (p.milestone) {
        calloutsHtml +=
          '<line x1="' + px + '" y1="' + (padT + 14) + '" x2="' + px + '" y2="' + py + '" stroke="#7e7576" stroke-width="1" />' +
          '<rect x="' + (px - 76) + '" y="' + (padT - 8) + '" width="152" height="22" rx="3" fill="#1b1b1b" />' +
          '<text x="' + px + '" y="' + (padT + 6) + '" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="600">' + Core.escapeHtml(p.milestone) + "</text>";
      }
      if (p.isToday) {
        calloutsHtml +=
          '<line x1="' + px + '" y1="' + (padT + 10) + '" x2="' + px + '" y2="' + yPos(0) + '" stroke="#0060ab" stroke-width="1.2" stroke-dasharray="3 3" />' +
          '<rect x="' + (px - 48) + '" y="' + (padT - 14) + '" width="96" height="22" rx="3" fill="#0060ab" />' +
          '<text x="' + px + '" y="' + padT + '" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700">' +
          (mode === "cumulative" ? "Oct 24: Today" : Core.escapeHtml(p.label)) +
          "</text>";
      }
    });

    var xLabelsHtml = points
      .filter(function (p) { return !p.milestone; })
      .map(function (p) {
        var px = xPos(p.xRatio);
        return (
          '<text x="' + px + '" y="' + (h - 10) + '" text-anchor="middle" fill="' + (p.isToday ? "#1b1c1c" : "#7e7576") + '" font-size="10.5" font-weight="' + (p.isToday ? "700" : "500") + '">' +
          Core.escapeHtml(p.label) +
          "</text>"
        );
      })
      .join("");

    var dotsHtml = solidPts
      .map(function (p) {
        var px = xPos(p.xRatio);
        var py = yPos(p.actual);
        return (
          '<circle class="analytics-line-svg__point" cx="' +
          px +
          '" cy="' +
          py +
          '" r="' +
          (p.isToday ? "5" : "3.5") +
          '" fill="#0060ab" stroke="#ffffff" stroke-width="1.8" data-an-pt-label="' +
          Core.escapeHtml(p.label) +
          '" data-an-pt-actual="' +
          p.actual +
          '" data-an-pt-ideal="' +
          p.ideal +
          '" />'
        );
      })
      .join("");

    return (
      '<svg class="analytics-line-svg" viewBox="0 0 ' + w + " " + h + '" aria-label="Project progress over time chart">' +
      "<defs>" +
      '<linearGradient id="tf-an-area-grad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#0060ab" stop-opacity="0.18" />' +
      '<stop offset="100%" stop-color="#0060ab" stop-opacity="0.01" />' +
      "</linearGradient>" +
      "</defs>" +
      gridHtml +
      scopeHtml +
      '<path d="' + idealPath + '" fill="none" stroke="#7e7576" stroke-width="1.6" stroke-dasharray="4 4" />' +
      '<path d="' + areaPath + '" fill="url(#tf-an-area-grad)" />' +
      '<path d="' + actualPath + '" fill="none" stroke="#0060ab" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />' +
      projHtml +
      calloutsHtml +
      dotsHtml +
      xLabelsHtml +
      "</svg>"
    );
  }

  /* ========================================================================
     Dashboard Render & Events
     ======================================================================== */
  function renderAnalytics() {
    var panel = document.getElementById("panel-analytics");
    if (!panel) return;

    var state = Core.getState();
    var data = computeAnalyticsData();
    var mode = (state.analytics && state.analytics.mode) || "cumulative";
    var modeSubtitle =
      mode === "weekly"
        ? "Weekly completed throughput vs target velocity (Oct 1 - Oct 28)"
        : mode === "daily"
          ? "Daily task completion throughput vs target pace (Oct 14 - Oct 24)"
          : "Cumulative completed tasks vs planned velocity baseline (Oct 1 - Oct 28)";

    var statusTiles = [
      { key: "done", dotMod: "done", label: "Completed", count: data.counts.done },
      { key: "in-progress", dotMod: "progress", label: "In Progress", count: data.counts["in-progress"] },
      { key: "in-review", dotMod: "review", label: "In Review", count: data.counts["in-review"] },
      { key: "todo", dotMod: "todo", label: "To Do", count: data.counts.todo }
    ];

    var statusTilesHtml = statusTiles
      .map(function (st) {
        var pct = data.total > 0 ? Math.round((st.count / data.total) * 100) : 0;
        return (
          '<button type="button" class="analytics-status-tile' +
          (analyticsHoverStatus === st.key ? " analytics-status-tile--active" : "") +
          '" data-an-status="' +
          st.key +
          '">' +
          '<span class="analytics-status-tile__name">' +
          '<span class="analytics-dot analytics-dot--' + st.dotMod + '"></span>' +
          "<span>" + Core.escapeHtml(st.label) + "</span>" +
          "</span>" +
          '<span class="tabular-nums"><span class="analytics-status-tile__val">' + st.count + '</span><span class="analytics-status-tile__pct">(' + pct + "%)</span></span>" +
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
          '<div class="analytics-member">' +
          '<div class="analytics-member__top">' +
          '<div class="analytics-member__info">' +
          '<span class="analytics-member__avatar analytics-member__avatar--' + m.id.toLowerCase() + '">' + Core.escapeHtml(m.id) + "</span>" +
          '<span class="analytics-member__name">' + Core.escapeHtml(m.name) + "</span>" +
          '<span class="analytics-member__role">' + Core.escapeHtml(m.role) + "</span>" +
          "</div>" +
          '<span class="analytics-member__stats tabular-nums">' +
          m.total + " tasks (" + summaryParts.join(", ") + ")" +
          "</span>" +
          "</div>" +
          '<div class="analytics-stack-bar" aria-label="' + Core.escapeHtml(m.name) + ' task allocation">' +
          '<span class="analytics-stack-bar__seg analytics-stack-bar__seg--done" style="width:' + doneW.toFixed(1) + '%"></span>' +
          '<span class="analytics-stack-bar__seg analytics-stack-bar__seg--prog" style="width:' + progW.toFixed(1) + '%"></span>' +
          (m.blk > 0 ? '<span class="analytics-stack-bar__seg analytics-stack-bar__seg--blk" style="width:' + blkW.toFixed(1) + '%"></span>' : "") +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    panel.innerHTML =
      '<div class="analytics-kpi-grid">' +
      /* KPI 1: Total Tasks */
      '<article class="analytics-card analytics-kpi">' +
      '<div class="analytics-kpi__top">' +
      '<span class="analytics-kpi__label">TOTAL TASKS</span>' +
      '<span class="analytics-kpi__badge analytics-kpi__badge--neutral">100% SCOPED</span>' +
      "</div>" +
      '<div class="analytics-kpi__main">' +
      '<span class="analytics-kpi__value tabular-nums">' + data.total + "</span>" +
      '<svg width="46" height="20" viewBox="0 0 46 20" fill="none" aria-hidden="true">' +
      '<polyline points="2,16 12,13 20,17 31,9 38,11 44,3" stroke="#0060ab" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />' +
      "</svg>" +
      "</div>" +
      '<div class="analytics-kpi__foot analytics-kpi__foot--strong">+12 this week</div>' +
      "</article>" +
      /* KPI 2: Completed Tasks */
      '<article class="analytics-card analytics-kpi">' +
      '<div class="analytics-kpi__top">' +
      '<span class="analytics-kpi__label">COMPLETED<br />TASKS</span>' +
      '<span class="analytics-kpi__badge analytics-kpi__badge--blue">&#8599; +8 VS LAST WK</span>' +
      "</div>" +
      '<div class="analytics-kpi__main">' +
      '<span class="analytics-kpi__value tabular-nums">' + data.counts.done + "</span>" +
      '<span class="analytics-kpi__right analytics-kpi__right--blue tabular-nums">' + data.completedPct + "%</span>" +
      "</div>" +
      '<div class="analytics-kpi__bar" aria-hidden="true"><div class="analytics-kpi__bar-fill" style="width:' + data.completedPct + '%"></div></div>' +
      "</article>" +
      /* KPI 3: In Progress */
      '<article class="analytics-card analytics-kpi">' +
      '<div class="analytics-kpi__top">' +
      '<span class="analytics-kpi__label">IN PROGRESS</span>' +
      '<span class="analytics-kpi__badge analytics-kpi__badge--blue">ON TRACK</span>' +
      "</div>" +
      '<div class="analytics-kpi__main">' +
      '<span class="analytics-kpi__value tabular-nums">' + data.counts["in-progress"] + "</span>" +
      '<span class="analytics-kpi__right analytics-kpi__right--pool tabular-nums">' + data.inProgPct + "% of pool</span>" +
      "</div>" +
      '<div class="analytics-kpi__foot">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>' +
      "<span>Currently active</span>" +
      "</div>" +
      "</article>" +
      /* KPI 4: Overdue Tasks */
      '<article class="analytics-card analytics-kpi">' +
      '<div class="analytics-kpi__top">' +
      '<span class="analytics-kpi__label">OVERDUE<br />TASKS</span>' +
      '<span class="analytics-kpi__badge analytics-kpi__badge--red">&#9888; ' + data.criticalBlockers + " CRITICAL BLOCKERS</span>" +
      "</div>" +
      '<div class="analytics-kpi__main">' +
      '<span class="analytics-kpi__value analytics-kpi__value--red tabular-nums">' + data.overdueCount + "</span>" +
      '<span class="analytics-kpi__right analytics-kpi__right--red tabular-nums">' + data.overduePct + "% risk</span>" +
      "</div>" +
      '<div class="analytics-kpi__foot analytics-kpi__foot--red">' +
      "<strong>!</strong> <span>Requires technical attention</span>" +
      "</div>" +
      "</article>" +
      "</div>" +
      /* Middle Row */
      '<div class="analytics-mid-grid">' +
      '<article class="analytics-card">' +
      '<div class="analytics-card__head">' +
      "<div>" +
      '<h2 class="analytics-card__title">Tasks by Status</h2>' +
      '<p class="analytics-card__sub">Distribution across ' + data.total + " total tracked tasks</p>" +
      "</div>" +
      "</div>" +
      '<div class="analytics-donut__wrap" id="an-donut-wrap">' +
      buildDonutSvg(data) +
      "</div>" +
      '<div class="analytics-status-grid">' +
      statusTilesHtml +
      "</div>" +
      "</article>" +
      '<article class="analytics-card">' +
      '<div class="analytics-card__head">' +
      "<div>" +
      '<h2 class="analytics-card__title">Team Workload &amp; Allocation</h2>' +
      '<p class="analytics-card__sub">Active capacity and assigned tasks per member</p>' +
      "</div>" +
      "</div>" +
      '<div class="analytics-workload__list">' +
      workloadHtml +
      "</div>" +
      '<div class="analytics-workload__legend">' +
      '<span class="analytics-workload__legend-item"><span class="analytics-workload__swatch analytics-workload__swatch--done"></span><span>Completed</span></span>' +
      '<span class="analytics-workload__legend-item"><span class="analytics-workload__swatch analytics-workload__swatch--prog"></span><span>In Progress</span></span>' +
      '<span class="analytics-workload__legend-item"><span class="analytics-workload__swatch analytics-workload__swatch--blk"></span><span>Overdue / Blocked</span></span>' +
      "</div>" +
      "</article>" +
      "</div>" +
      /* Bottom Row: Project Progress Over Time */
      '<article class="analytics-card">' +
      '<div class="analytics-card__head">' +
      "<div>" +
      '<h2 class="analytics-card__title">Project Progress Over Time</h2>' +
      '<p class="analytics-card__sub">' + Core.escapeHtml(modeSubtitle) + "</p>" +
      "</div>" +
      '<div class="analytics-progress__controls">' +
      '<div class="analytics-progress__legend">' +
      '<span class="analytics-progress__legend-item"><span class="analytics-progress__sample analytics-progress__sample--actual"></span><span>Actual Completed</span></span>' +
      '<span class="analytics-progress__legend-item"><span class="analytics-progress__sample analytics-progress__sample--ideal"></span><span>Ideal Baseline</span></span>' +
      '<span class="analytics-progress__legend-item"><span class="analytics-progress__sample analytics-progress__sample--scope"></span><span>Total Scope (' + data.total + ")</span></span>" +
      "</div>" +
      '<div class="analytics-seg" role="group" aria-label="Progress chart granularity">' +
      '<button type="button" class="analytics-seg__btn' + (mode === "daily" ? " analytics-seg__btn--active" : "") + '" data-an-mode="daily">Daily</button>' +
      '<button type="button" class="analytics-seg__btn' + (mode === "weekly" ? " analytics-seg__btn--active" : "") + '" data-an-mode="weekly">Weekly</button>' +
      '<button type="button" class="analytics-seg__btn' + (mode === "cumulative" ? " analytics-seg__btn--active" : "") + '" data-an-mode="cumulative">Cumulative</button>' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="analytics-chart-wrap">' +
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
        var state = Core.getState();
        if (!state.analytics) state.analytics = {};
        state.analytics.mode = modeBtn.getAttribute("data-an-mode");
        Core.saveState();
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
        Core.showTooltip(
          e,
          '<div class="tooltip-tf__title">' + Core.escapeHtml(lbl) + "</div>" +
            '<div class="tooltip-tf__meta">Actual: ' + Core.escapeHtml(act) + " · Baseline: " + Core.escapeHtml(ideal) + "</div>"
        );
      } else {
        Core.hideTooltip();
      }
    });

    panel.addEventListener("mouseleave", Core.hideTooltip);
  }

  Core.registerRenderer("analytics", renderAnalytics);
  window.TaskFlowAnalytics = { render: renderAnalytics };

  document.addEventListener("DOMContentLoaded", bindAnalyticsInteractions);
})();
