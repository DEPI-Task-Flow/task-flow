/* ==========================================================================
   Gantt Chart Responsive Logic — Phone Timeline Graph Visibility
   ========================================================================== */
(function () {
  "use strict";

  var Core = window.TaskFlowCore;
  if (!Core) return;

  function applyMobileMode(mode) {
    var panel = document.getElementById("panel-gantt");
    if (!panel) return;

    panel.classList.remove("gantt-panel--mobile-graph", "gantt-panel--mobile-wbs");
    if (mode === "graph") {
      panel.classList.add("gantt-panel--mobile-graph");
    } else if (mode === "wbs") {
      panel.classList.add("gantt-panel--mobile-wbs");
    }

    var btns = document.querySelectorAll("[data-gantt-mobile-mode]");
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute("data-gantt-mobile-mode") === mode;
      btns[i].classList.toggle("gantt-scale__btn--active", active);
      btns[i].setAttribute("aria-pressed", active ? "true" : "false");
    }
  }

  function centerMobileTimelineOnActiveWindow() {
    if (window.innerWidth > 767) return;
    var scrollEl = document.getElementById("gantt-timeline-scroll");
    if (!scrollEl) return;
    var todayLine = scrollEl.querySelector(".gantt-timeline__today-line");
    if (todayLine) {
      var leftPx = parseFloat(todayLine.style.left) || 0;
      scrollEl.scrollLeft = Math.max(0, leftPx - scrollEl.clientWidth * 0.35);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var switcher = document.getElementById("gantt-mobile-switch");
    if (switcher) {
      switcher.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-gantt-mobile-mode]");
        if (!btn) return;
        var mode = btn.getAttribute("data-gantt-mobile-mode");
        Core.getState().gantt.mobileMode = mode;
        Core.saveState();
        applyMobileMode(mode);
        if (window.TaskFlowGantt) {
          window.TaskFlowGantt.render();
          setTimeout(centerMobileTimelineOnActiveWindow, 0);
        }
      });
    }

    applyMobileMode(Core.getState().gantt.mobileMode || "split");
    setTimeout(centerMobileTimelineOnActiveWindow, 50);

    window.addEventListener("resize", function () {
      if (window.TaskFlowGantt) {
        window.TaskFlowGantt.render();
      }
      if (window.innerWidth <= 767) {
        applyMobileMode(Core.getState().gantt.mobileMode || "split");
      } else {
        applyMobileMode("split");
      }
    });
  });
})();
