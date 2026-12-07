document.addEventListener("DOMContentLoaded", () => {
  const page = document.getElementById("notificationsPage");
  if (!page) return;

  const toggleReadUrl = page.dataset.toggleReadUrl;
  const activeTab = page.dataset.activeTab;
  const antiForgeryToken = document.querySelector('#notifAntiForgeryForm input[name="__RequestVerificationToken"]')?.value || "";

  // 1. Auto-submit type filter dropdown
  document.querySelectorAll("#notifFilterForm [data-auto-submit]").forEach((sel) => {
    sel.addEventListener("change", () => sel.closest("form")?.submit());
  });

  // 2. Compact Mode Toggle (remembered per browser)
  const compactBtn = document.getElementById("compactModeToggle");
  const applyCompact = (enabled) => {
    page.classList.toggle("notif-page--compact", enabled);
    if (compactBtn) {
      compactBtn.classList.toggle("notif-compact-btn--active", enabled);
      compactBtn.setAttribute("aria-pressed", String(enabled));
    }
  };

  applyCompact(localStorage.getItem("tf_notif_compact") === "true");

  compactBtn?.addEventListener("click", () => {
    const next = !page.classList.contains("notif-page--compact");
    localStorage.setItem("tf_notif_compact", String(next));
    applyCompact(next);
  });

  // 3. Single-Row Read/Unread Toggle -> POST /Notification/ToggleRead
  const checkIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>';
  const mailIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>';

  page.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-toggle-read]");
    if (!btn || !toggleReadUrl) return;

    const id = btn.dataset.toggleRead;
    const row = btn.closest(".notif-row");
    if (!id || !row) return;

    btn.disabled = true;

    try {
      const body = new URLSearchParams({ id });
      const res = await fetch(toggleReadUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "RequestVerificationToken": antiForgeryToken
        },
        body: body.toString()
      });

      if (!res.ok) throw new Error("Toggle failed");
      const data = await res.json();

      if (activeTab === "unread" && data.isRead) {
        const group = row.closest(".notif-group");
        row.remove();
        if (group && group.querySelectorAll(".notif-row").length === 0) {
          group.remove();
        }
      } else {
        row.classList.toggle("notif-row--read", data.isRead);
        const label = data.isRead ? "Mark as unread" : "Mark as read";
        btn.title = label;
        btn.setAttribute("aria-label", label);
        btn.innerHTML = data.isRead ? mailIconSvg : checkIconSvg;
      }

      // Update header badge + tab counter + topbar button state
      const badge = document.getElementById("notifUnreadBadge");
      const tabCount = document.getElementById("notifUnreadTabCount");
      const markAllBtn = document.getElementById("markAllReadBtn");

      if (badge) {
        badge.textContent = `${data.unreadCount} UNREAD`;
        badge.classList.toggle("d-none", data.unreadCount === 0);
      }
      if (tabCount) {
        tabCount.textContent = `(${data.unreadCount})`;
      }
      if (markAllBtn) {
        markAllBtn.disabled = data.unreadCount === 0;
      }
    } finally {
      btn.disabled = false;
    }
  });
});