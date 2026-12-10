(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const dataScript = document.getElementById('analyticsInitialData');
    if (!dataScript) return;

    const { escapeHtml } = window.TaskFlow;

    let payload = null;
    try {
      payload = JSON.parse(dataScript.textContent || '{}');
    } catch {
      return;
    }

    // Render Status Distribution Donut Chart (Pure SVG)
    const donutContainer = document.getElementById('statusDonutContainer');
    const slices = payload.statusDistribution || [];

    function renderDonut(highlightLabel = null) {
      if (!donutContainer) return;

      const total = slices.reduce((sum, s) => sum + (s.count || 0), 0);
      const size = 160;
      const strokeWidth = 22;
      const radius = (size - strokeWidth) / 2;
      const circumference = 2 * Math.PI * radius;

      let offset = 0;
      const circlesHtml = slices
        .filter((s) => s.count > 0)
        .map((slice) => {
          const fraction = total > 0 ? slice.count / total : 0;
          const dash = fraction * circumference;
          const isDimmed = highlightLabel && highlightLabel !== slice.label;
          const opacity = isDimmed ? '0.28' : '1';

          const circle = `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}"
                        fill="none"
                        stroke="${escapeHtml(slice.color)}"
                        stroke-width="${strokeWidth}"
                        stroke-dasharray="${dash} ${circumference - dash}"
                        stroke-dashoffset="${-offset}"
                        opacity="${opacity}"
                        style="transition: opacity 0.15s ease;" />`;

          offset += dash;
          return circle;
        })
        .join('');

      const activeSlice = highlightLabel
        ? slices.find((s) => s.label === highlightLabel)
        : null;

      const centerCount = activeSlice ? activeSlice.count : total;
      const centerCaption = activeSlice ? activeSlice.label : 'Total Tasks';

      donutContainer.innerHTML = `
                <svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Task status distribution">
                    <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="#F3F4F6" stroke-width="${strokeWidth}" />
                    ${circlesHtml}
                </svg>
                <div class="an-donut__center">
                    <span class="an-donut__total">${centerCount}</span>
                    <span class="an-donut__caption">${escapeHtml(centerCaption)}</span>
                </div>`;
    }

    // Interactive Legend hover for Donut
    document
      .querySelectorAll('#statusDonutLegend [data-status-slice]')
      .forEach((item) => {
        const label = item.getAttribute('data-status-slice');
        item.style.cursor = 'pointer';
        item.addEventListener('mouseenter', () => renderDonut(label));
        item.addEventListener('mouseleave', () => renderDonut(null));
      });

    // Render Delivery Progress Bar Chart
    const progressContainer = document.getElementById('progressChartContainer');

    function renderProgress(mode) {
      if (!progressContainer) return;

      const series = payload.progress?.[mode] || [];
      const maxVal = Math.max(1, ...series.map((p) => p.value || 0));

      const colsHtml = series
        .map((point) => {
          const pct = Math.round(((point.value || 0) / maxVal) * 100);
          return `
                        <div class="an-bar-col">
                            <span class="an-bar-col__val">${point.value}</span>
                            <div class="an-bar-col__track" title="${escapeHtml(point.label)}: ${point.value} completed">
                                <div class="an-bar-col__fill" style="height: ${pct}%"></div>
                            </div>
                            <span class="an-bar-col__label">${escapeHtml(point.label)}</span>
                        </div>`;
        })
        .join('');

      progressContainer.innerHTML = `<div class="an-bar-grid">${colsHtml}</div>`;
    }

    document.querySelectorAll('[data-progress-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-progress-mode') || 'daily';
        document.querySelectorAll('[data-progress-mode]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('an-mode-switch__btn--active', active);
          b.classList.toggle('fw-semibold', active);
          b.classList.toggle('bg-transparent', !active);
        });
        renderProgress(mode);
      });
    });

    renderDonut();
    renderProgress('daily');
  });
})();
