document.addEventListener("DOMContentLoaded", () => {
  const page = document.querySelector(".task-detail-page");
  if (!page) return;

  const antiForgeryToken = document.querySelector('#taskDetailAntiForgeryForm input[name="__RequestVerificationToken"]')?.value || "";

  // 1. Auto-submit Status, Priority, and Due Date forms
  page.querySelectorAll("[data-auto-submit]").forEach((input) => {
    input.addEventListener("change", () => input.closest("form")?.submit());
  });

  // 2. Description Inline Edit & Formatting Buttons
  const descReadView = document.getElementById("descReadView");
  const descEditForm = document.getElementById("descEditForm");
  const descTextarea = document.getElementById("descTextarea");
  const descCancelBtn = document.getElementById("descCancelBtn");

  const openDescEditor = () => {
    if (!descReadView || !descEditForm || !descTextarea) return;
    descReadView.classList.add("d-none");
    descEditForm.classList.remove("d-none");
    descTextarea.focus();
  };

  if (descReadView && descEditForm) {
    descReadView.addEventListener("click", (e) => {
      if (e.target.closest("[data-copy-code]")) return;
      openDescEditor();
    });
  }

  if (descCancelBtn && descReadView && descEditForm) {
    descCancelBtn.addEventListener("click", () => {
      descEditForm.classList.add("d-none");
      descReadView.classList.remove("d-none");
    });
  }

  page.querySelectorAll("[data-rte]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openDescEditor();
      if (!descTextarea) return;

      const action = btn.dataset.rte;
      if (action === "edit") return;

      const wrap = action === "bold" ? "**" : action === "italic" ? "*" : "`";
      const start = descTextarea.selectionStart;
      const end = descTextarea.selectionEnd;
      const selected = descTextarea.value.slice(start, end) || "text";
      descTextarea.value =
        descTextarea.value.slice(0, start) +
        wrap + selected + wrap +
        descTextarea.value.slice(end);
      descTextarea.focus();
    });
  });

  // 3. Copy Code Snippet
  page.querySelectorAll("[data-copy-code]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const code = btn.closest(".task-code-card")?.querySelector("pre")?.textContent;
      if (!code || !navigator.clipboard) return;
      await navigator.clipboard.writeText(code);
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = "Copy"; }, 1500);
    });
  });

  // 4. Inline Subtask Toggle (AJAX -> SQL Server)
  const toggleSubtaskUrl = page.dataset.toggleSubtaskUrl;
  const subtaskSummaryText = document.getElementById("subtaskSummaryText");
  const subtaskProgressBar = document.getElementById("subtaskProgressBar");

  page.querySelectorAll("[data-subtask-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const subtaskId = btn.dataset.subtaskToggle;
      const row = btn.closest(".task-subtask");
      if (!subtaskId || !row || !toggleSubtaskUrl) return;

      const body = new URLSearchParams({ subtaskId });
      const res = await fetch(toggleSubtaskUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "RequestVerificationToken": antiForgeryToken
        },
        body: body.toString()
      });

      if (!res.ok) return;
      const data = await res.json();

      row.classList.toggle("task-subtask--done", data.isCompleted);
      btn.setAttribute("aria-pressed", String(data.isCompleted));

      const pill = row.querySelector("[data-subtask-pill]");
      if (pill) {
        pill.classList.toggle("task-subtask__pill--pending", !data.isCompleted);
        const prefix = pill.textContent.split("·")[0].trim();
        pill.textContent = `${prefix} · ${data.isCompleted ? "Done" : "Pending"}`;
      }

      if (subtaskSummaryText) {
        subtaskSummaryText.textContent = `${data.done} of ${data.total} completed (${data.percent}%)`;
      }
      if (subtaskProgressBar) {
        subtaskProgressBar.style.width = `${data.percent}%`;
      }
    });
  });

  // 5. Inline Add Subtask / Assignee / Tag Form Toggles
  const openSubBtn = document.getElementById("openAddSubtaskBtn");
  const subForm = document.getElementById("addSubtaskForm");
  const cancelSubBtn = document.getElementById("cancelAddSubtaskBtn");
  if (openSubBtn && subForm) {
    openSubBtn.addEventListener("click", () => {
      openSubBtn.classList.add("d-none");
      subForm.classList.remove("d-none");
      document.getElementById("newSubtaskInput")?.focus();
    });
  }
  if (cancelSubBtn && openSubBtn && subForm) {
    cancelSubBtn.addEventListener("click", () => {
      subForm.reset();
      subForm.classList.add("d-none");
      openSubBtn.classList.remove("d-none");
    });
  }

  const toggleAssignBtn = document.getElementById("toggleAssignFormBtn");
  const addAssignForm = document.getElementById("addAssigneeForm");
  if (toggleAssignBtn && addAssignForm) {
    toggleAssignBtn.addEventListener("click", () => addAssignForm.classList.toggle("d-none"));
  }

  const toggleTagBtn = document.getElementById("toggleAddTagBtn");
  const addTagForm = document.getElementById("addTagForm");
  if (toggleTagBtn && addTagForm) {
    toggleTagBtn.addEventListener("click", () => {
      addTagForm.classList.toggle("d-none");
      if (!addTagForm.classList.contains("d-none")) {
        document.getElementById("newTagInput")?.focus();
      }
    });
  }

  // 6. Estimated Hours Slider Live Sync + Persist on Change
  const hoursRange = document.getElementById("estimatedHoursRange");
  const railHoursLabel = document.getElementById("railHoursLabel");
  const headerHoursLabel = document.getElementById("headerHoursLabel");
  const updateHoursUrl = page.dataset.updateHoursUrl;

  if (hoursRange) {
    hoursRange.addEventListener("input", () => {
      const val = hoursRange.value;
      if (railHoursLabel) railHoursLabel.textContent = `${val}h`;
      if (headerHoursLabel) headerHoursLabel.textContent = `${val}h allocation`;
    });

    hoursRange.addEventListener("change", async () => {
      if (!updateHoursUrl) return;
      const body = new URLSearchParams({
        id: hoursRange.dataset.taskId,
        estimatedHours: hoursRange.value
      });
      await fetch(updateHoursUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "RequestVerificationToken": antiForgeryToken
        },
        body: body.toString()
      });
    });
  }

  // 7. Comment @ Mention Helper
  const mentionBtn = document.getElementById("mentionHelperBtn");
  const commentTextarea = document.getElementById("commentTextarea");
  if (mentionBtn && commentTextarea) {
    mentionBtn.addEventListener("click", () => {
      const name = mentionBtn.dataset.firstMember || "Team";
      const sep = commentTextarea.value && !commentTextarea.value.endsWith(" ") ? " " : "";
      commentTextarea.value += `${sep}@${name} `;
      commentTextarea.focus();
    });
  }

  // 8. Esc Shortcut Back to Kanban Board (when not typing or in modal)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (document.querySelector(".modal.show")) return;

    const boardUrl = page.dataset.boardUrl;
    if (boardUrl) window.location.href = boardUrl;
  });
});