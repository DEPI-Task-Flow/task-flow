document.addEventListener("DOMContentLoaded", () => {
  // 1. Auto-submit directory form on workspace/status/sort change
  const filterForm = document.getElementById("directoryFilterForm");
  if (filterForm) {
    filterForm.querySelectorAll("[data-auto-submit]").forEach((select) => {
      select.addEventListener("change", () => filterForm.submit());
    });
  }

  // 2. Populate Edit Project modal from clicked card button
  const editModal = document.getElementById("editProjectModal");
  if (editModal) {
    editModal.addEventListener("show.bs.modal", (event) => {
      const btn = event.relatedTarget;
      if (!btn) return;

      document.getElementById("editProjectId").value = btn.dataset.projectId || "";
      document.getElementById("editProjectWorkspaceId").value = btn.dataset.projectWorkspace || "";
      document.getElementById("editProjectName").value = btn.dataset.projectName || "";
      document.getElementById("editProjectKey").value = btn.dataset.projectKey || "";
      document.getElementById("editProjectDescription").value = btn.dataset.projectDescription || "";
      document.getElementById("editProjectStatus").value = btn.dataset.projectStatus || "Active";
      document.getElementById("editProjectEndDate").value = btn.dataset.projectEnddate || "";
    });
  }
});