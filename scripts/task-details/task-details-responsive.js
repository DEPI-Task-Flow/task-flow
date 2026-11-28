/* ==========================================================================
   Task Details Responsive Logic — Viewport Behavior
   ========================================================================== */
(function () {
  "use strict";

  function syncDetailCompactLayout() {
    var detailPage = document.getElementById("page-task-detail");
    if (!detailPage) return;
    detailPage.classList.toggle("task-detail-page--compact", window.innerWidth <= 768);
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncDetailCompactLayout();
    window.addEventListener("resize", syncDetailCompactLayout);
  });
})();
