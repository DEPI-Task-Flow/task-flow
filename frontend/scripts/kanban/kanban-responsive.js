/* ==========================================================================
   Kanban Board Responsive Helpers — TaskFlow Precision
   ========================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var board = document.getElementById("kb-board");
    if (!board) return;

    window.addEventListener("resize", function () {
      if (window.innerWidth <= 768 && board.scrollLeft !== 0) {
        board.scrollLeft = 0;
      }
    });
  });
})();
