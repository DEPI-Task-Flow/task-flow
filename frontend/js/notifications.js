(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.getElementById('notificationsPage');
    const groupsContainer = document.getElementById('notifGroupsContainer');
    if (!page || !groupsContainer) return;

    const unreadBadge = document.getElementById('notifUnreadBadge');
    const unreadTabCount = document.getElementById('notifUnreadTabCount');
    const markAllReadBtn = document.getElementById('markAllReadBtn');
    const typeFilter = document.getElementById('notifTypeFilter');
    const compactToggle = document.getElementById('compactModeToggle');
    const pendingSection = document.getElementById('pendingInvitesSection');

    const { updateTopbarBell } = window.TaskFlow;

    const CHECK_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>`;
    const ENVELOPE_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>`;

    let activeTab = page.dataset.activeTab || 'all';

    function getRows() {
      return Array.from(groupsContainer.querySelectorAll('.notif-row'));
    }

    function setRowReadState(row, isRead) {
      row.classList.toggle('notif-row--read', isRead);
      const btn = row.querySelector('[data-toggle-read]');
      if (btn) {
        btn.innerHTML = isRead ? ENVELOPE_ICON : CHECK_ICON;
        btn.title = isRead ? 'Mark as unread' : 'Mark as read';
        btn.setAttribute(
          'aria-label',
          isRead ? 'Mark as unread' : 'Mark as read',
        );
      }
    }

    function updateCountsAndFilters() {
      const rows = getRows();
      const unreadTotal = rows.filter(
        (r) => !r.classList.contains('notif-row--read'),
      ).length;
      const selectedType = typeFilter?.value || 'all';

      // Sync header badges, tab counters, and topbar filled/empty bell
      if (unreadBadge) {
        unreadBadge.textContent = `${unreadTotal} UNREAD`;
        unreadBadge.classList.toggle('d-none', unreadTotal === 0);
      }
      if (unreadTabCount) unreadTabCount.textContent = `(${unreadTotal})`;
      if (markAllReadBtn) markAllReadBtn.disabled = unreadTotal === 0;

      updateTopbarBell(unreadTotal);

      // Apply tab + type filters across groups
      let totalVisible = 0;
      groupsContainer.querySelectorAll('.notif-group').forEach((group) => {
        const groupRows = Array.from(group.querySelectorAll('.notif-row'));
        let groupVisible = 0;
        let groupUnread = 0;

        groupRows.forEach((row) => {
          const isRead = row.classList.contains('notif-row--read');
          if (!isRead) groupUnread++;

          const matchesTab = activeTab === 'all' || !isRead;
          const matchesType =
            selectedType === 'all' || row.dataset.notifType === selectedType;
          const show = matchesTab && matchesType;

          row.classList.toggle('d-none', !show);
          if (show) {
            groupVisible++;
            totalVisible++;
          }
        });

        group.classList.toggle('d-none', groupVisible === 0);

        const countEl = group.querySelector('.notif-group__count');
        if (countEl) {
          countEl.textContent = `${groupVisible} ${groupVisible === 1 ? 'update' : 'updates'}`;
        }

        const dotEl = group.querySelector('.notif-group__dot');
        if (dotEl) dotEl.classList.toggle('d-none', groupUnread === 0);

        const groupMarkBtn = group.querySelector('[data-mark-group-read]');
        if (groupMarkBtn) groupMarkBtn.disabled = groupUnread === 0;
      });

      // Toggle empty state message
      let emptyEl = groupsContainer.querySelector('.notif-empty');
      if (totalVisible === 0) {
        if (!emptyEl) {
          emptyEl = document.createElement('div');
          emptyEl.className = 'notif-empty bg-white border p-4 text-center';
          emptyEl.innerHTML = `
                        <p class="fw-semibold mb-1">All caught up</p>
                        <p class="notif-empty__sub mb-0">No notifications match your current filter.</p>`;
          groupsContainer.appendChild(emptyEl);
        }
      } else if (emptyEl) {
        emptyEl.remove();
      }
    }

    // Tabs: All / Unread
    document.querySelectorAll('[data-notif-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-notif-tab') || 'all';
        page.dataset.activeTab = activeTab;

        document.querySelectorAll('[data-notif-tab]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('notif-tabs__btn--active', active);
          b.classList.toggle('fw-semibold', active);
          b.setAttribute('aria-selected', String(active));
        });

        updateCountsAndFilters();
      });
    });

    // Type dropdown filter
    typeFilter?.addEventListener('change', updateCountsAndFilters);

    // Compact density toggle
    compactToggle?.addEventListener('click', () => {
      const isCompact = page.classList.toggle('notif-page--compact');
      compactToggle.setAttribute('aria-pressed', String(isCompact));
    });

    // Mark all as read
    markAllReadBtn?.addEventListener('click', () => {
      getRows().forEach((row) => setRowReadState(row, true));
      updateCountsAndFilters();
    });

    // Mark group read & single-row read/unread toggle
    groupsContainer.addEventListener('click', (event) => {
      const groupBtn = event.target.closest('[data-mark-group-read]');
      if (groupBtn) {
        const group = groupBtn.closest('.notif-group');
        group
          ?.querySelectorAll('.notif-row')
          .forEach((row) => setRowReadState(row, true));
        updateCountsAndFilters();
        return;
      }

      const toggleBtn = event.target.closest('[data-toggle-read]');
      if (toggleBtn) {
        const row = toggleBtn.closest('.notif-row');
        if (!row) return;
        const willBeRead = !row.classList.contains('notif-row--read');
        setRowReadState(row, willBeRead);
        updateCountsAndFilters();
      }
    });

    // Pending workspace invitations Accept / Decline
    pendingSection?.addEventListener('click', (event) => {
      const actionBtn = event.target.closest('[data-invite-action]');
      if (!actionBtn) return;

      const inviteRow = actionBtn.closest('[data-pending-invite]');
      if (!inviteRow) return;

      const action = actionBtn.getAttribute('data-invite-action');
      inviteRow.innerHTML = `
                <div class="d-flex align-items-center justify-content-between w-100">
                    <span class="notif-row__message mb-0">
                        ${
                          action === 'accept'
                            ? 'Invitation accepted. <strong>Mobile Platform Studio</strong> is now available in your workspace switcher.'
                            : 'Invitation declined.'
                        }
                    </span>
                    ${action === 'accept' ? '<a class="notif-row__view-link text-decoration-none fw-semibold" href="workspace.html">Open Workspace ›</a>' : ''}
                </div>`;

      const remaining =
        pendingSection.querySelectorAll('[data-invite-action]').length / 2;
      const countLabel = pendingSection.querySelector('.notif-group__count');
      if (countLabel) {
        countLabel.textContent =
          remaining > 0 ? `${remaining} pending` : '0 pending';
      }
    });

    updateCountsAndFilters();
  });
})();
