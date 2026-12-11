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

  // 3. Require typing active workspace name to confirm workspace deletion
  const deleteWorkspaceModal = document.getElementById("deleteWorkspaceModal");
  if (deleteWorkspaceModal) {
    const confirmInput = document.getElementById("deleteWorkspaceConfirmInput");
    const confirmBtn = document.getElementById("confirmDeleteWorkspaceBtn");

    if (confirmInput && confirmBtn) {
      const expectedName = (confirmInput.dataset.expectedName || "").trim();

      const updateConfirmState = () => {
        confirmBtn.disabled = confirmInput.value.trim() !== expectedName;
      };

      confirmInput.addEventListener("input", updateConfirmState);

      deleteWorkspaceModal.addEventListener("shown.bs.modal", () => {
        confirmInput.focus();
      });

      deleteWorkspaceModal.addEventListener("hidden.bs.modal", () => {
        confirmInput.value = "";
        confirmBtn.disabled = true;
      });
    }
  }
});