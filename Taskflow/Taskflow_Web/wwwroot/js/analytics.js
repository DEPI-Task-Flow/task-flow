document.addEventListener("DOMContentLoaded", () => {
  const dataNode = document.getElementById("analyticsInitialData");
  const donutSvg = document.getElementById("analyticsDonutSvg");
  const progressSvg = document.getElementById("analyticsProgressSvg");
  const tooltip = document.getElementById("analyticsTooltip");

  if (!dataNode || !donutSvg || !progressSvg) return;

  const payload = JSON.parse(dataNode.textContent || "{}");
  const totalScope = payload.totalScope || 0;
  const statusBreakdown = payload.statusBreakdown || [];
  const seriesMap = payload.series || { cumulative: [], weekly: [], daily: [] };

  let activeStatusKey = null;
  let activeChartMode = "cumulative";

  const showTooltip = (html, x, y) => {
    if (!tooltip) return;
    tooltip.innerHTML = html;
    tooltip.hidden = false;
    const left = Math.min(window.innerWidth - tooltip.offsetWidth - 16, x + 14);
    const top = Math.min(window.innerHeight - tooltip.offsetHeight - 16, y + 14);
    tooltip.style.left = `${Math.max(8, left)}px`;
    tooltip.style.top = `${Math.max(8, top)}px`;
  };

  const hideTooltip = () => {
    if (tooltip) tooltip.hidden = true;
  };

  /* =========================================================
     1. Interactive Tasks-by-Status SVG Donut
     ========================================================= */
  const renderDonut = () => {
    const cx = 100;
    const cy = 100;
    const r = 74;
    const circumference = 2 * Math.PI * r;
    const activeItem = statusBreakdown.find((s) => s.key === activeStatusKey);

    let segmentsHtml = "";
    if (totalScope === 0) {
      segmentsHtml = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E5E5E5" stroke-width="22" />`;
    } else {
      let offset = 0;
      segmentsHtml = statusBreakdown
        .filter((s) => s.count > 0)
        .map((s) => {
          const length = (s.count / totalScope) * circumference;
          const dashArray = `${Math.max(0, length - 1.5)} ${circumference}`;
          const dashOffset = -offset;
          offset += length;

          const isSelected = activeStatusKey === s.key;
          const isDimmed = activeStatusKey && !isSelected;

          return `
                        <circle class="analytics-donut__slice"
                                cx="${cx}" cy="${cy}" r="${r}"
                                fill="none"
                                stroke="${s.colorHex}"
                                stroke-width="${isSelected ? 26 : 22}"
                                stroke-dasharray="${dashArray}"
                                stroke-dashoffset="${dashOffset}"
                                transform="rotate(-90 ${cx} ${cy})"
                                opacity="${isDimmed ? 0.32 : 1}"
                                data-slice-key="${s.key}" />`;
        })
        .join("");
    }

    const centerVal = activeItem ? activeItem.count : totalScope;
    const centerLbl = activeItem ? activeItem.label.toUpperCase() : "TOTAL TASKS";

    donutSvg.innerHTML = `
            ${segmentsHtml}
            <text x="${cx}" y="${cy + 4}" text-anchor="middle" class="analytics-donut__center-val">${centerVal}</text>
            <text x="${cx}" y="${cy + 22}" text-anchor="middle" class="analytics-donut__center-lbl">${centerLbl}</text>`;

    document.querySelectorAll("[data-status-key]").forEach((tile) => {
      tile.classList.toggle("analytics-status-tile--active", tile.dataset.statusKey === activeStatusKey);
    });
  };

  donutSvg.addEventListener("click", (e) => {
    const slice = e.target.closest("[data-slice-key]");
    if (!slice) return;
    const key = slice.dataset.sliceKey;
    activeStatusKey = activeStatusKey === key ? null : key;
    renderDonut();
  });

  donutSvg.addEventListener("mousemove", (e) => {
    const slice = e.target.closest("[data-slice-key]");
    if (!slice) {
      hideTooltip();
      return;
    }
    const item = statusBreakdown.find((s) => s.key === slice.dataset.sliceKey);
    if (!item) return;
    showTooltip(
      `<div class="fw-semibold">${item.label}</div><div class="analytics-tooltip__meta">${item.count} tasks (${item.percent}% of total)</div>`,
      e.clientX,
      e.clientY
    );
  });

  donutSvg.addEventListener("mouseleave", hideTooltip);

  document.querySelectorAll("[data-status-key]").forEach((tile) => {
    tile.addEventListener("click", () => {
      const key = tile.dataset.statusKey;
      activeStatusKey = activeStatusKey === key ? null : key;
      renderDonut();
    });
  });

  /* =========================================================
     2. Interactive Progress Over Time SVG Chart
     ========================================================= */
  const renderProgressChart = () => {
    const points = seriesMap[activeChartMode] || [];
    const width = 880;
    const height = 260;
    const padLeft = 44;
    const padRight = 24;
    const padTop = 36;
    const padBottom = 32;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    if (!points.length) {
      progressSvg.innerHTML = `<text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="#737373" font-size="12">No task activity recorded yet.</text>`;
      return;
    }

    const rawMax = Math.max(
      activeChartMode === "cumulative" ? totalScope : 0,
      ...points.map((p) => Math.max(p.actual, p.ideal)),
      5
    );
    const yMax = Math.ceil((rawMax * 1.15) / 5) * 5;
    const yTicks = 5;

    const xAt = (idx) =>
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;

    const yAt = (val) => padTop + plotH - (val / yMax) * plotH;

    // Horizontal gridlines + Y labels
    let gridHtml = "";
    for (let i = 0; i <= yTicks; i++) {
      const val = Math.round((yMax / yTicks) * i);
      const y = yAt(val);
      gridHtml += `
                <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#EFEFEF" stroke-width="1" />
                <text x="${padLeft - 10}" y="${y + 4}" text-anchor="end" fill="#737373" font-size="10">${val}</text>`;
    }

    // Scope reference line (Cumulative mode only)
    let scopeHtml = "";
    if (activeChartMode === "cumulative" && totalScope > 0) {
      const scopeY = yAt(totalScope);
      scopeHtml = `
                <line x1="${padLeft}" y1="${scopeY}" x2="${width - padRight}" y2="${scopeY}" stroke="#CCCCCC" stroke-width="1" stroke-dasharray="4 4" />
                <text x="${width - padRight}" y="${scopeY - 6}" text-anchor="end" fill="#737373" font-size="10">Total Scope: ${totalScope}</text>`;
    }

    // Ideal dashed baseline
    const idealPath = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${xAt(idx).toFixed(1)} ${yAt(p.ideal).toFixed(1)}`)
      .join(" ");

    // Actual completed path + soft area
    const actualPath = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${xAt(idx).toFixed(1)} ${yAt(p.actual).toFixed(1)}`)
      .join(" ");

    const areaPath = `${actualPath} L ${xAt(points.length - 1).toFixed(1)} ${yAt(0).toFixed(1)} L ${xAt(0).toFixed(1)} ${yAt(0).toFixed(1)} Z`;

    // X-axis labels, Today callout, and hoverable points
    const labelStep = points.length > 10 ? 2 : 1;
    let xLabelsHtml = "";
    let todayHtml = "";
    let dotsHtml = "";

    points.forEach((p, idx) => {
      const x = xAt(idx);
      const y = yAt(p.actual);

      if (idx % labelStep === 0 || idx === points.length - 1) {
        xLabelsHtml += `<text x="${x}" y="${height - 10}" text-anchor="middle" fill="#737373" font-size="10">${p.label}</text>`;
      }

      if (p.isToday && p.callout) {
        const badgeW = Math.max(88, p.callout.length * 6.5 + 16);
        const badgeX = Math.min(width - padRight - badgeW, Math.max(padLeft, x - badgeW / 2));
        todayHtml = `
                    <line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + plotH}" stroke="#0067B8" stroke-width="1" stroke-dasharray="3 3" />
                    <rect x="${badgeX}" y="6" width="${badgeW}" height="20" rx="2" fill="#0067B8" />
                    <text x="${badgeX + badgeW / 2}" y="19" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="600">${p.callout}</text>`;
      }

      dotsHtml += `
                <circle class="analytics-line-svg__point"
                        cx="${x}" cy="${y}" r="4"
                        fill="#FFFFFF" stroke="#0067B8" stroke-width="2"
                        data-pt-idx="${idx}" />`;
    });

    progressSvg.innerHTML = `
            <defs>
                <linearGradient id="tfAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#0067B8" stop-opacity="0.14" />
                    <stop offset="100%" stop-color="#0067B8" stop-opacity="0.01" />
                </linearGradient>
            </defs>
            ${gridHtml}
            ${scopeHtml}
            <path d="${areaPath}" fill="url(#tfAreaGrad)" />
            <path d="${idealPath}" fill="none" stroke="#8A8A8A" stroke-width="1.5" stroke-dasharray="4 4" />
            <path d="${actualPath}" fill="none" stroke="#0067B8" stroke-width="2.2" stroke-linejoin="round" />
            ${todayHtml}
            ${dotsHtml}
            ${xLabelsHtml}`;
  };

  progressSvg.addEventListener("mousemove", (e) => {
    const pt = e.target.closest("[data-pt-idx]");
    if (!pt) {
      hideTooltip();
      return;
    }
    const points = seriesMap[activeChartMode] || [];
    const p = points[Number(pt.dataset.ptIdx)];
    if (!p) return;

    showTooltip(
      `<div class="fw-semibold">${p.label}</div><div class="analytics-tooltip__meta">Completed: ${p.actual} · Baseline: ${p.ideal}</div>`,
      e.clientX,
      e.clientY
    );
  });

  progressSvg.addEventListener("mouseleave", hideTooltip);

  document.querySelectorAll("[data-chart-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeChartMode = btn.dataset.chartMode;
      document.querySelectorAll("[data-chart-mode]").forEach((b) => {
        const active = b.dataset.chartMode === activeChartMode;
        b.classList.toggle("analytics-seg__btn--active", active);
        b.classList.toggle("fw-semibold", active);
      });
      renderProgressChart();
    });
  });

  // Initial render
  renderDonut();
  renderProgressChart();
});