(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    const searchInput = document.getElementById('projectSearchInput');
    const statusFilter = document.getElementById('projectStatusFilter');
    const sortSelect = document.getElementById('projectSortSelect');
    const countLabel = document.getElementById('projectVisibleCount');
    const workspaceSwitcher = document.getElementById('workspaceSwitcher');

    const createWorkspaceForm = document.getElementById('createWorkspaceForm');
    const deleteWorkspaceBtn = document.getElementById('deleteWorkspaceBtn');
    const deleteWorkspaceModalEl = document.getElementById(
      'deleteWorkspaceModal',
    );
    const deleteWorkspaceForm = document.getElementById('deleteWorkspaceForm');
    const createProjectForm = document.getElementById('createProjectForm');

    function syncWorkspaceControls() {
      if (!workspaceSwitcher) return;
      const hasWorkspaces = workspaceSwitcher.options.length > 0;
      workspaceSwitcher.disabled = !hasWorkspaces;
      if (deleteWorkspaceBtn) {
        deleteWorkspaceBtn.disabled = !hasWorkspaces;
      }
    }

    const { escapeHtml } = window.TaskFlow;

    function getCards() {
      return Array.from(grid.querySelectorAll('[data-project-card]'));
    }

    function updateKpis() {
      const cards = getCards();
      const activeCount = cards.filter(
        (c) => c.dataset.status === 'Active',
      ).length;
      const reviewCount = cards.filter(
        (c) => c.dataset.status === 'In Review',
      ).length;
      const doneCount = cards.filter(
        (c) => c.dataset.status === 'Completed',
      ).length;

      const kpiValues = document.querySelectorAll('.ws-kpi__value');
      if (kpiValues.length >= 3) {
        kpiValues[0].textContent = String(activeCount);
        kpiValues[1].textContent = String(reviewCount);
        kpiValues[2].textContent = String(doneCount);
      }
    }

    function applyFiltersAndSort() {
      const term = (searchInput?.value || '').trim().toLowerCase();
      const status = statusFilter?.value || 'All';
      const sortBy = sortSelect?.value || 'updated';

      const cards = getCards();

      // Sort DOM nodes
      cards.sort((a, b) => {
        if (sortBy === 'name') {
          return (a.dataset.name || '').localeCompare(b.dataset.name || '');
        }
        if (sortBy === 'progress') {
          return (
            Number(b.dataset.progress || 0) - Number(a.dataset.progress || 0)
          );
        }
        return Number(b.dataset.order || 0) - Number(a.dataset.order || 0);
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        grid.appendChild(card);

        const matchesStatus =
          status === 'All' || card.dataset.status === status;
        const haystack =
          `${card.dataset.name || ''} ${card.dataset.key || ''}`.toLowerCase();
        const matchesSearch = !term || haystack.includes(term);

        const visible = matchesStatus && matchesSearch;
        card.classList.toggle('d-none', !visible);
        if (visible) visibleCount++;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${visibleCount} of ${cards.length} projects`;
      }
    }

    // Preserve initial order index for "Recently updated"
    getCards().forEach((card, index, list) => {
      card.dataset.order = String(list.length - index);
    });

    searchInput?.addEventListener('input', applyFiltersAndSort);
    statusFilter?.addEventListener('change', applyFiltersAndSort);
    sortSelect?.addEventListener('change', applyFiltersAndSort);

    // Create Workspace modal handler
    if (createWorkspaceForm && workspaceSwitcher) {
      createWorkspaceForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = document.getElementById('wsNameInput')?.value.trim();
        if (!name) return;

        const option = document.createElement('option');
        option.value = String(Date.now());
        option.textContent = name;
        option.selected = true;
        workspaceSwitcher.appendChild(option);
        syncWorkspaceControls();

        createWorkspaceForm.reset();
        window.bootstrap?.Modal.getInstance(
          document.getElementById('createWorkspaceModal'),
        )?.hide();
      });
    }

    // Delete Workspace modal handler
    if (deleteWorkspaceModalEl && deleteWorkspaceForm && workspaceSwitcher) {
      const targetNameEl = document.getElementById('deleteWorkspaceTargetName');
      const confirmLabelEl = document.getElementById(
        'deleteWorkspaceConfirmLabel',
      );
      const confirmInput = document.getElementById(
        'deleteWorkspaceConfirmInput',
      );
      const confirmBtn = document.getElementById('confirmDeleteWorkspaceBtn');
      let expectedName = '';

      deleteWorkspaceModalEl.addEventListener('show.bs.modal', () => {
        const selectedOption =
          workspaceSwitcher.options[workspaceSwitcher.selectedIndex];
        expectedName = (selectedOption?.textContent || '').trim();
        if (targetNameEl) targetNameEl.textContent = expectedName;
        if (confirmLabelEl) confirmLabelEl.textContent = expectedName;
        if (confirmInput) {
          confirmInput.value = '';
          confirmInput.placeholder = expectedName;
        }
        if (confirmBtn) confirmBtn.disabled = true;
      });

      deleteWorkspaceModalEl.addEventListener('shown.bs.modal', () => {
        confirmInput?.focus();
      });

      deleteWorkspaceModalEl.addEventListener('hidden.bs.modal', () => {
        if (confirmInput) confirmInput.value = '';
        if (confirmBtn) confirmBtn.disabled = true;
      });

      confirmInput?.addEventListener('input', () => {
        if (confirmBtn) {
          confirmBtn.disabled =
            !expectedName || confirmInput.value.trim() !== expectedName;
        }
      });

      deleteWorkspaceForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const idx = workspaceSwitcher.selectedIndex;
        if (idx < 0) return;

        workspaceSwitcher.remove(idx);
        if (workspaceSwitcher.options.length > 0) {
          workspaceSwitcher.selectedIndex = 0;
        }
        syncWorkspaceControls();

        window.bootstrap?.Modal.getInstance(deleteWorkspaceModalEl)?.hide();
      });
    }

    syncWorkspaceControls();

    // Create Project modal handler
    if (createProjectForm) {
      createProjectForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const name = document.getElementById('projNameInput')?.value.trim();
        const rawKey = document
          .getElementById('projKeyInput')
          ?.value.trim()
          .toUpperCase();
        const desc =
          document.getElementById('projDescInput')?.value.trim() ||
          'No project description provided yet.';
        const endDateRaw = document.getElementById('projEndInput')?.value;

        if (!name || !rawKey) return;

        let dueLabel = 'No due date';
        if (endDateRaw) {
          const parsed = new Date(`${endDateRaw}T00:00:00`);
          if (!Number.isNaN(parsed.getTime())) {
            dueLabel = `Due ${parsed.toLocaleDateString('en-US', {
              month: 'short',
              day: '2-digit',
            })}`;
          }
        }

        const col = document.createElement('div');
        col.className = 'col-12 col-md-6 col-xl-4';
        col.setAttribute('data-project-card', '');
        col.dataset.status = 'Active';
        col.dataset.name = name;
        col.dataset.key = rawKey;
        col.dataset.progress = '0';
        col.dataset.order = String(Date.now());

        col.innerHTML = `
                    <article class="ws-card bg-white border p-3 h-100 d-flex flex-column justify-content-between gap-3">
                        <div class="d-flex flex-column gap-2">
                            <div class="d-flex align-items-center justify-content-between gap-2">
                                <span class="ws-card__key border px-2 py-0 fw-semibold">${escapeHtml(rawKey)}</span>
                                <span class="ws-status ws-status--active px-2 py-0 fw-semibold">Active</span>
                            </div>
                            <h2 class="ws-card__title fw-bold mb-0">
                                <a class="ws-card__title-link text-decoration-none" href="board.html">${escapeHtml(name)}</a>
                            </h2>
                            <p class="ws-card__desc mb-0">${escapeHtml(desc)}</p>
                        </div>
                        <div class="d-flex flex-column gap-3">
                            <div>
                                <div class="d-flex align-items-center justify-content-between ws-card__progress-meta mb-1">
                                    <span>0 / 0 tasks done</span>
                                    <strong>0%</strong>
                                </div>
                                <div class="progress ws-card__progress rounded-pill" aria-label="Project progress 0%">
                                    <div class="progress-bar ws-card__progress-fill" style="width: 0%"></div>
                                </div>
                            </div>
                            <div class="d-flex align-items-center justify-content-between pt-2 border-top">
                                <div class="ws-avatars d-inline-flex align-items-center" aria-label="Assigned members">
                                    <span class="ws-avatar ws-avatar--black rounded-circle fw-bold">AR</span>
                                </div>
                                <span class="ws-card__due">${escapeHtml(dueLabel)}</span>
                            </div>
                            <div class="d-flex align-items-center justify-content-between gap-2 pt-2 border-top ws-card__links">
                                <a class="ws-card__nav-link text-decoration-none fw-semibold" href="board.html">Board ›</a>
                                <a class="ws-card__nav-link text-decoration-none fw-semibold" href="gantt.html">Gantt ›</a>
                                <a class="ws-card__nav-link text-decoration-none fw-semibold" href="analytics.html">Analytics ›</a>
                            </div>
                        </div>
                    </article>`;

        grid.prepend(col);
        updateKpis();
        applyFiltersAndSort();

        createProjectForm.reset();
        window.bootstrap?.Modal.getInstance(
          document.getElementById('createProjectModal'),
        )?.hide();
      });
    }

    applyFiltersAndSort();
  });
})();
