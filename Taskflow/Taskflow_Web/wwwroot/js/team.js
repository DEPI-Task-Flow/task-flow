document.addEventListener("DOMContentLoaded", () => {
  // 1. Auto-submit filter toolbar dropdowns
  const filterForm = document.getElementById("teamFilterForm");
  if (filterForm) {
    filterForm.querySelectorAll("[data-auto-submit]").forEach((select) => {
      select.addEventListener("change", () => filterForm.submit());
    });
  }

  // 2. Auto-submit inline role selector
  document.querySelectorAll("[data-role-select]").forEach((select) => {
    select.addEventListener("change", () => {
      select.closest("form")?.submit();
    });
  });

  // 3. Populate Assign Team modal from clicked row button
  const assignModal = document.getElementById("assignTeamModal");
  if (assignModal) {
    assignModal.addEventListener("show.bs.modal", (event) => {
      const btn = event.relatedTarget;
      if (!btn) return;

      document.getElementById("assignMemberUserId").value = btn.dataset.memberId || "";
      document.getElementById("assignMemberName").textContent = btn.dataset.memberName || "";
      document.getElementById("assignTeamSelect").value = btn.dataset.memberTeam || "";
    });
  }
});