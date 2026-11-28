/* ==========================================================================
   Analytics Dashboard Responsive Logic — Chart Scroll Framing on Small Viewports
   ========================================================================== */
(function () {
  "use strict";

  function focusLatestProgressPoint() {
    if (window.innerWidth > 768) return;
    var wrap = document.querySelector(".analytics-chart-wrap");
    if (wrap && wrap.scrollWidth > wrap.clientWidth) {
      wrap.scrollLeft = wrap.scrollWidth - wrap.clientWidth;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(focusLatestProgressPoint, 40);
    window.addEventListener("resize", focusLatestProgressPoint);
  });
})();
