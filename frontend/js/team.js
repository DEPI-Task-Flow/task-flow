(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.getElementById('teamTableBody');
    if (!tbody) return;

    const searchInput = document.getElementById('teamSearchInput');
    const roleFilter = document.getElementById('teamRoleFilter');
    const statusFilter = document.getElementById('teamStatusFilter');
    const visibleCountEl = document.getElementById('teamVisibleCount');

    const inviteForm = document.getElementById('inviteMemberForm');
    const createTeamForm = document.getElementById('createTeamForm');
    const inviteTeamSelect = document.getElementById('inviteTeamSelect');

    const { escapeHtml, getInitials } = window.TaskFlow;

    function getRows() {
      return Array.from(tbody.querySelectorAll('[data-member-row]'));
    }

    function refreshKpis() {
      const rows = getRows();
      const total = rows.length;
      const active = rows.filter((r) => r.dataset.status === 'Active').length;
      const pending = rows.filter((r) => r.dataset.status === 'Pending').length;

      const owners = rows.filter((r) => r.dataset.role === 'Owner').length;
      const admins = rows.filter((r) => r.dataset.role === 'Admin').length;
      const standard = total - owners - admins;

      const kpiValues = document.querySelectorAll('.team-kpi__value');
      if (kpiValues.length >= 3) {
        kpiValues[0].textContent = String(total);
        kpiValues[1].textContent = String(active);
        kpiValues[2].textContent = String(pending);
      }

      const activePct = total > 0 ? ((active * 100) / total).toFixed(1) : '0.0';
      const pendingPct =
        total > 0 ? ((pending * 100) / total).toFixed(1) : '0.0';

      const activeMeta = document.querySelector('.team-kpi__meta--active');
      const pendingMeta = document.querySelector('.team-kpi__meta--pending');
      if (activeMeta) activeMeta.textContent = `${activePct}% active`;
      if (pendingMeta) pendingMeta.textContent = `${pendingPct}% pending`;

      const seatsBox = document.querySelector('.team-kpi__seats');
      if (seatsBox) {
        seatsBox.innerHTML = `
                    <span class="border px-2 py-0 fw-semibold">${owners} Owner</span>
                    <span class="border px-2 py-0 fw-semibold">${admins} Admin</span>
                    <span class="border px-2 py-0 fw-semibold">${standard} Standard</span>`;
      }
    }

    function applyFilters() {
      const term = (searchInput?.value || '').trim().toLowerCase();
      const role = roleFilter?.value || 'All';
      const status = statusFilter?.value || 'All';

      const rows = getRows();
      let visible = 0;

      rows.forEach((row) => {
        const matchesRole = role === 'All' || row.dataset.role === role;
        const matchesStatus = status === 'All' || row.dataset.status === status;
        const haystack =
          `${row.dataset.search || ''} ${row.textContent || ''}`.toLowerCase();
        const matchesSearch = !term || haystack.includes(term);

        const show = matchesRole && matchesStatus && matchesSearch;
        row.classList.toggle('d-none', !show);
        if (show) visible++;
      });

      if (visibleCountEl) {
        visibleCountEl.textContent = `Showing ${visible} of ${rows.length} members`;
      }
    }

    searchInput?.addEventListener('input', applyFilters);
    roleFilter?.addEventListener('change', applyFilters);
    statusFilter?.addEventListener('change', applyFilters);

    // Table inline actions: role change, approve, resend, remove/revoke
    tbody.addEventListener('change', (event) => {
      const select = event.target.closest('.team-inline-select');
      if (!select) return;
      const row = select.closest('[data-member-row]');
      if (!row) return;

      if (['Admin', 'Member', 'Viewer'].includes(select.value)) {
        row.dataset.role = select.value;
        refreshKpis();
        applyFilters();
      }
    });

    tbody.addEventListener('click', (event) => {
      const row = event.target.closest('[data-member-row]');
      if (!row) return;

      const removeBtn = event.target.closest('[data-remove-member]');
      if (removeBtn) {
        const name =
          row.querySelector('.team-table__name')?.textContent?.trim() ||
          'this member';
        if (window.confirm(`Remove ${name} from the workspace?`)) {
          row.remove();
          refreshKpis();
          applyFilters();
        }
        return;
      }

      const approveBtn = event.target.closest('[data-approve-invite]');
      if (approveBtn) {
        const currentRole = row.dataset.role || 'Member';
        row.dataset.status = 'Active';

        const cells = row.querySelectorAll('td');
        if (cells.length >= 6) {
          cells[1].innerHTML = `
                        <select class="form-select form-select-sm team-inline-select rounded-1" aria-label="Change member role">
                            <option value="Admin" ${currentRole === 'Admin' ? 'selected' : ''}>Admin</option>
                            <option value="Member" ${currentRole === 'Member' ? 'selected' : ''}>Member</option>
                            <option value="Viewer" ${currentRole === 'Viewer' ? 'selected' : ''}>Viewer</option>
                        </select>`;
          cells[3].innerHTML =
            '<span class="team-status-pill team-status-pill--active px-2 py-1 fw-semibold">Active</span>';
          cells[4].textContent = 'Just now';
          cells[5].innerHTML =
            '<button type="button" class="btn btn-light btn-sm border text-danger" data-remove-member>Remove</button>';
        }

        refreshKpis();
        applyFilters();
        return;
      }

      const resendBtn = event.target.closest('[data-resend-invite]');
      if (resendBtn) {
        const original = resendBtn.textContent;
        resendBtn.textContent = 'Sent';
        resendBtn.disabled = true;
        setTimeout(() => {
          resendBtn.textContent = original;
          resendBtn.disabled = false;
        }, 1800);
      }
    });

    // Invite Member Modal
    inviteForm?.addEventListener('submit', (event) => {
      event.preventDefault();

      const email = document.getElementById('inviteEmailInput')?.value.trim();
      const role =
        document.getElementById('inviteRoleSelect')?.value || 'Member';
      const teamOption =
        inviteTeamSelect?.options[inviteTeamSelect.selectedIndex];
      const teamName =
        teamOption && teamOption.value
          ? teamOption.textContent.trim()
          : 'Unassigned';

      if (!email) return;

      const nameGuess = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
      const initials = getInitials(nameGuess);

      const tr = document.createElement('tr');
      tr.setAttribute('data-member-row', '');
      tr.dataset.role = role;
      tr.dataset.status = 'Pending';
      tr.dataset.search = `${nameGuess} ${email} ${teamName}`;

      tr.innerHTML = `
                <td class="px-3 py-3">
                    <div class="d-flex align-items-center gap-2">
                        <span class="team-avatar team-avatar--gray rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0">${escapeHtml(initials)}</span>
                        <div class="lh-sm">
                            <div class="fw-semibold team-table__name">${escapeHtml(nameGuess)}</div>
                            <div class="team-table__email">${escapeHtml(email)}</div>
                        </div>
                    </div>
                </td>
                <td class="px-3 py-3">
                    <span class="team-role-pill px-2 py-1 fw-semibold">${escapeHtml(role)}</span>
                </td>
                <td class="px-3 py-3">
                    <div class="lh-sm">
                        <div class="fw-medium">${escapeHtml(teamName)}</div>
                        <div class="team-table__sub">Invitation pending acceptance</div>
                    </div>
                </td>
                <td class="px-3 py-3">
                    <span class="team-status-pill team-status-pill--pending px-2 py-1 fw-semibold">Pending</span>
                </td>
                <td class="px-3 py-3 team-table__date">Just now</td>
                <td class="px-3 py-3 text-end">
                    <div class="d-inline-flex align-items-center gap-1">
                        <button type="button" class="btn btn-dark btn-sm fw-semibold" data-approve-invite>Approve</button>
                        <button type="button" class="btn btn-light btn-sm border" data-resend-invite>Resend</button>
                        <button type="button" class="btn btn-light btn-sm border text-danger" data-remove-member>Revoke</button>
                    </div>
                </td>`;

      tbody.appendChild(tr);
      refreshKpis();
      applyFilters();

      inviteForm.reset();
      window.bootstrap?.Modal.getInstance(
        document.getElementById('inviteMemberModal'),
      )?.hide();
    });

    // Create Team Modal
    createTeamForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const teamName = document.getElementById('teamNameInput')?.value.trim();
      if (!teamName) return;

      const newVal = String(Date.now());
      const selects = [
        inviteTeamSelect,
        ...Array.from(
          tbody.querySelectorAll('select.team-inline-select'),
        ).filter((s) => Array.from(s.options).some((o) => o.value === '')),
      ].filter(Boolean);

      selects.forEach((select) => {
        const opt = document.createElement('option');
        opt.value = newVal;
        opt.textContent = teamName;
        select.appendChild(opt);
      });

      createTeamForm.reset();
      window.bootstrap?.Modal.getInstance(
        document.getElementById('createTeamModal'),
      )?.hide();
    });

    refreshKpis();
    applyFilters();
  });
})();
