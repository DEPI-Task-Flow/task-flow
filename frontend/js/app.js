(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const clean = String(name ?? '').trim();
    if (!clean) return 'TF';
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function updateTopbarBell(unreadCount) {
    const bellLink = document.querySelector('.app-topbar__icon-link');
    if (!bellLink) return;

    const hasUnread = unreadCount > 0;
    bellLink.setAttribute(
      'aria-label',
      hasUnread ? `Notifications (${unreadCount} unread)` : 'Notifications',
    );
    bellLink.setAttribute(
      'title',
      hasUnread ? `${unreadCount} unread notifications` : 'Notifications',
    );

    bellLink.innerHTML = hasUnread
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" fill="none" />
               </svg>
               <span class="app-topbar__notif-dot position-absolute rounded-circle border border-white"
                     style="top: 2px; right: 2px; width: 8px; height: 8px; background-color: #0067B8;"
                     aria-hidden="true"></span>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
               </svg>`;

    const dropdownNotifItem = document.querySelector(
      '.app-topbar .dropdown-menu a[href*="notifications"]',
    );
    if (dropdownNotifItem) {
      dropdownNotifItem.textContent = hasUnread
        ? `Notifications (${unreadCount})`
        : 'Notifications';
    }
  }

  window.TaskFlow = {
    escapeHtml,
    getInitials,
    updateTopbarBell,
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Close mobile offcanvas sidebar after clicking a nav link
    const sidebarEl = document.getElementById('workspaceSidebar');
    if (sidebarEl && window.bootstrap) {
      sidebarEl.querySelectorAll('.app-sidebar__link').forEach((link) => {
        link.addEventListener('click', () => {
          const instance = window.bootstrap.Offcanvas.getInstance(sidebarEl);
          if (instance) instance.hide();
        });
      });
    }
  });
})();
