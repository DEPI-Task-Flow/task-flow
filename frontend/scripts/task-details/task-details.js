/* ==========================================================================
   Task Details Page Logic (Image 1) — TaskFlow Precision
   ========================================================================== */
(function () {
  "use strict";

  var Core = window.TaskFlowCore;
  if (!Core) return;

  var detailUi = {
    editingDesc: false,
    addingSubtask: false,
    showEarlierComments: false,
    addingTag: false,
    addingAssignee: false
  };

  var MEMBER_TITLES = {
    SC: { role: "Cloud Platform Lead", sub: "Primary \u00b7 Cloud Lead", secondarySub: "Secondary \u00b7 Cloud Lead" },
    MV: { role: "Security & IAM", sub: "Primary \u00b7 Security", secondarySub: "Secondary \u00b7 Security" },
    ER: { role: "Core Infrastructure SRE", sub: "Primary \u00b7 Infrastructure", secondarySub: "Secondary \u00b7 SRE" },
    AR: { role: "Executive Architect & Admin", sub: "Primary \u00b7 Architecture", secondarySub: "Secondary \u00b7 Admin" },
    DK: { role: "Frontend & Portal Lead", sub: "Primary \u00b7 Portal", secondarySub: "Secondary \u00b7 Frontend" }
  };

  /* ========================================================================
     Task Details Data Hydration & Formatting
     ======================================================================== */
  function ensureTaskDetails(task) {
    if (task.detailsHydrated) return task;
    task.detailsHydrated = true;

    if (task.id === "CLD-1018") {
      task.detailCategories = ["INFRASTRUCTURE", "MULTI-REGION", "FAILOVER SPEC"];
      task.detailSubtitle = "Architecture RFC #492 \u00b7 Active-Passive Ingress Failover Cluster with synthetic probe verification";
      task.detailDescription =
        "Provision an enterprise-grade automated DNS failover architecture leveraging dual-region egress gateways spanning `us-east-1` (Primary) and `us-west-2` (Secondary Hot Standby). The system integrates Route 53 latency routing policies coupled with Azure Traffic Manager health-probe endpoints.\n\n" +
        "Health check threshold is configured to 3 consecutive sample failures across a 10-second polling cadence, triggering an autonomous failover with TTL clamped to 30 seconds. Zero handshake interruption must be validated for ongoing mTLS connections across the edge proxy network.";
      task.detailCodeTitle = "TERRAFORM POLICY FRAGMENT (MAIN.TF)";
      task.detailCodeLang = "HCL v1.6.2";
      task.detailCode =
        'resource "aws_route53_record" "failover_routing" {\n' +
        '  zone_id = var.contoso_primary_zone_id\n' +
        '  name    = "api.cloud.contoso.internal"\n' +
        '  type    = "A"\n\n' +
        '  failover_routing_policy {\n' +
        '    type = "PRIMARY"\n' +
        '  }\n\n' +
        '  set_identifier  = "primary-us-east-cluster"\n' +
        '  health_check_id = aws_route53_health_check.east_ingress_probe.id\n' +
        '  alias {\n' +
        '    name                   = module.east_alb.dns_name\n' +
        '    zone_id                = module.east_alb.zone_id\n' +
        '    evaluate_target_health = true\n' +
        '  }\n' +
        "}";
      task.detailSubtasks = [
        { id: "st-1", text: "Configure health check probes on US-East-1 and US-West-2 ingress gateways", assigneeId: "SC", done: true },
        { id: "st-2", text: "Provision Terraform state backend on Azure Blob with lease locking", assigneeId: "AR", done: true },
        { id: "st-3", text: "Setup automated DNS failover TTL to 30 seconds for disaster recovery testing", assigneeId: "ER", done: true },
        { id: "st-4", text: "Implement CloudWatch / Azure Monitor latency alarms and synthetic transactions", assigneeId: "MV", done: true },
        { id: "st-5", text: "Execute chaos testing drill simulating regional datacenter drop", assigneeId: "SC", done: true },
        { id: "st-6", text: "Validate zero dropped active TLS handshakes during split-brain simulation", assigneeId: "SC", done: true },
        { id: "st-7", text: "Write Runbook documentation in Confluence / Contoso Knowledge Hub", assigneeId: "AR", done: true },
        { id: "st-8", text: "Conduct security team sign-off for cross-regional SCIM endpoint exposure", assigneeId: "MV", done: false },
        { id: "st-9", text: "Final performance audit under 15k Req/sec synthetic load", assigneeId: "MV", done: false },
        { id: "st-10", text: "Update staging environment DNS records to production mirror", assigneeId: "SC", done: false }
      ];
      task.detailComments = [
        { id: "c-1", authorId: "AR", time: "2 days ago", text: "Initial RFC #492 approved by architecture board. Ensure Route 53 alias records preserve mTLS session tickets." },
        { id: "c-2", authorId: "ER", time: "1 day ago", text: "Completed TTL clamping verification on staging DNS resolver cluster." },
        { id: "c-3", authorId: "SC", time: "Yesterday", text: "Blob state backend lease locking is live in westus2 storage account." },
        { id: "c-4", authorId: "DK", time: "6 hours ago", text: "Dashboard telemetry endpoint hooked into Traffic Manager synthetic probe webhooks." },
        { id: "c-5", authorId: "SC", time: "2 hours ago", text: "Automated failover latency is currently clocking at 14.2s, well below the 30s SLA target. Health check probes are logging 100% heartbeat fidelity on Azure Traffic Manager. Ready for security audit." },
        { id: "c-6", authorId: "MV", time: "45 mins ago", text: "Reviewing cross-regional ingress IAM roles now. Looks fully compliant with Azure CIS benchmark 1.4. I will sign off on criterion #8 as soon as the synthetic traffic tests clear." }
      ];
      task.estimatedHours = 24;
      task.secondaryAssignees = ["MV"];
      task.reporterId = "AR";
      task.detailTags = ["Infrastructure", "Terraform", "High-Availability", "DNS-Policy"];
      task.detailStartLabel = "Oct 14, 09:30 UTC";
      task.detailCreatedLabel = "Oct 14, 09:30 UTC";
      task.detailDueIso = "2025-10-25";
      task.updatedMeta = "Updated 12 mins ago by Sarah Chen";
      task.commentsCount = task.detailComments.length;
      return task;
    }

    task.detailCategories = (task.tags && task.tags.length ? task.tags : ["CLOUD MIGRATION"]).map(function (tg) {
      return tg.toUpperCase();
    });
    task.detailSubtitle = "Azure Cloud Migration Phase 2 \u00b7 Tracked work item " + task.id + " under PRJ-CLD-102";
    task.detailDescription =
      "Execute and validate `" + task.title + "` as part of the Contoso Engineering Azure Cloud Migration Phase 2 delivery track.\n\n" +
      "Ensure all security policies, automated verification checks, and rollback procedures are documented prior to marking this task complete.";
    task.detailCodeTitle = "";
    task.detailCodeLang = "";
    task.detailCode = "";

    var totalSub = Math.max(0, task.subtasksTotal || 0);
    var doneSub = Math.min(totalSub, Math.max(0, task.subtasksDone || 0));
    var builtSubs = [];
    if (totalSub > 0) {
      for (var i = 0; i < totalSub; i++) {
        builtSubs.push({
          id: "st-" + (i + 1),
          text: "Acceptance criterion #" + (i + 1) + " for " + task.id,
          assigneeId: task.assigneeId || "AR",
          done: i < doneSub
        });
      }
    } else {
      builtSubs.push({
        id: "st-1",
        text: "Complete implementation & peer verification for " + task.id,
        assigneeId: task.assigneeId || "AR",
        done: task.status === "done"
      });
    }
    task.detailSubtasks = builtSubs;
    task.subtasksTotal = builtSubs.length;
    task.subtasksDone = builtSubs.filter(function (s) { return s.done; }).length;

    task.detailComments = [];
    var cTarget = Math.max(0, task.commentsCount || 0);
    if (cTarget > 0) {
      for (var cIdx = 0; cIdx < cTarget; cIdx++) {
        var authId = cIdx % 2 === 0 ? (task.assigneeId || "SC") : "AR";
        task.detailComments.push({
          id: "c-" + (cIdx + 1),
          authorId: authId,
          time: cIdx === cTarget - 1 ? "Today" : (cTarget - cIdx) + " hours ago",
          text: cIdx === cTarget - 1
            ? "Synced latest status for " + task.id + " across the migration workspace."
            : "Verified milestone checkpoint #" + (cIdx + 1) + " for " + task.title + "."
        });
      }
    }

    task.estimatedHours = task.estimatedHours || 16;
    task.secondaryAssignees = task.secondaryAssignees || [];
    task.reporterId = task.reporterId || "AR";
    task.detailTags = task.tags && task.tags.length ? task.tags.slice() : ["Migration"];
    task.detailStartLabel = Core.formatShortDate(task.startDate || "2025-10-14") + ", 09:30 UTC";
    task.detailCreatedLabel = Core.formatShortDate(task.startDate || "2025-10-14") + ", 09:30 UTC";
    task.detailDueIso = task.endDate || "2025-10-25";
    task.updatedMeta = "Updated recently by " + (Core.TEAM_MEMBERS[task.assigneeId] || "Alex Rivera");
    return task;
  }

  function syncTaskFromSubtasks(task) {
    if (!Array.isArray(task.detailSubtasks)) return;
    task.subtasksTotal = task.detailSubtasks.length;
    task.subtasksDone = task.detailSubtasks.filter(function (s) { return s.done; }).length;
    if (task.subtasksTotal > 0) {
      task.subtasksLabel =
        task.subtasksDone +
        "/" +
        task.subtasksTotal +
        (task.status === "in-review" && task.subtasksDone === task.subtasksTotal ? " subtasks ready" : " subtasks");
      task.ganttProgress = Math.round((task.subtasksDone / task.subtasksTotal) * 100);
      if (task.status === "done") task.ganttProgress = 100;
    } else {
      task.subtasksLabel = "";
      task.ganttProgress = task.status === "done" ? 100 : 0;
    }
  }

  function formatDescriptionHtml(rawText) {
    var paragraphs = String(rawText || "").split(/\n\s*\n/);
    return paragraphs
      .filter(function (p) { return p.trim(); })
      .map(function (para) {
        var escaped = Core.escapeHtml(para.trim());
        escaped = escaped.replace(/`([^`]+)`/g, '<code class="task-inline-code">$1</code>');
        escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        escaped = escaped.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        escaped = escaped.replace(/\n/g, "<br />");
        return "<p>" + escaped + "</p>";
      })
      .join("");
  }

  /* ========================================================================
     Task Details Page Render
     ======================================================================== */
  function renderTaskDetail() {
    var detailPage = document.getElementById("page-task-detail");
    if (!detailPage) return;

    var state = Core.getState();
    if (!state.activeDetailTaskId) {
      state.activeDetailTaskId = "CLD-1018";
    }

    var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
    if (!task) {
      task = state.tasks[0];
      if (!task) {
        Core.closeTaskDetail();
        return;
      }
      state.activeDetailTaskId = task.id;
    }
    ensureTaskDetails(task);

    var subs = task.detailSubtasks || [];
    var subDone = subs.filter(function (s) { return s.done; }).length;
    var subTotal = subs.length;
    var subPct = subTotal > 0 ? Math.round((subDone / subTotal) * 100) : 0;

    var categoriesHtml = (task.detailCategories || [])
      .map(function (cat, idx) {
        return (
          '<span class="task-detail-main__cat-chip' +
          (idx === 0 ? " task-detail-main__cat-chip--primary" : "") +
          '">' +
          Core.escapeHtml(cat) +
          "</span>"
        );
      })
      .join("");

    var descSectionHtml = detailUi.editingDesc
      ? '<div class="task-detail-desc-edit">' +
        '<textarea id="detail-desc-textarea" class="task-detail-desc-edit__textarea">' + Core.escapeHtml(task.detailDescription || "") + "</textarea>" +
        '<div class="task-detail-desc-edit__actions">' +
        '<button type="button" class="btn-tf btn-tf--ghost btn-tf--sm" id="detail-desc-cancel">Cancel</button>' +
        '<button type="button" class="btn-tf btn-tf--primary btn-tf--sm" id="detail-desc-save">Save Description</button>' +
        "</div>" +
        "</div>"
      : '<div class="task-detail-desc" id="detail-desc-view" title="Click to edit description">' +
        formatDescriptionHtml(task.detailDescription) +
        "</div>";

    var codeHtml = task.detailCode
      ? '<div class="task-code-card">' +
        '<div class="task-code-card__head">' +
        '<span class="task-code-card__head-left">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>' +
        "<span>" + Core.escapeHtml(task.detailCodeTitle || "CODE SNIPPET") + "</span>" +
        "</span>" +
        '<span class="task-code-card__head-right">' +
        "<span>" + Core.escapeHtml(task.detailCodeLang || "CODE") + "</span>" +
        '<button type="button" class="btn-tf btn-tf--link" id="detail-copy-code">Copy</button>' +
        "</span>" +
        "</div>" +
        '<pre class="task-code-card__pre">' + Core.escapeHtml(task.detailCode) + "</pre>" +
        "</div>"
      : "";

    var subtasksHtml = subs
      .map(function (st) {
        var statusTag = st.done ? Core.escapeHtml(st.assigneeId + " \u00b7 Done") : Core.escapeHtml(st.assigneeId + " \u00b7 Pending");
        return (
          '<div class="task-subtask' + (st.done ? " task-subtask--done" : "") + '" data-detail-sub-toggle="' + Core.escapeHtml(st.id) + '" role="checkbox" aria-checked="' + (st.done ? "true" : "false") + '" tabindex="0">' +
          '<div class="task-subtask__left">' +
          '<span class="task-subtask__box" aria-hidden="true">' +
          '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
          "</span>" +
          '<span class="task-subtask__text">' + Core.escapeHtml(st.text) + "</span>" +
          "</div>" +
          '<span class="task-subtask__pill' + (st.done ? "" : " task-subtask__pill--pending") + '">' + statusTag + "</span>" +
          "</div>"
        );
      })
      .join("");

    var addSubHtml = detailUi.addingSubtask
      ? '<form class="task-subtasks__add-form" id="detail-add-sub-form">' +
        '<input type="text" class="tf-input" id="detail-new-sub-text" placeholder="Enter acceptance criterion or subtask..." required />' +
        '<select class="tf-select-sm task-subtasks__add-select" id="detail-new-sub-assignee">' +
        '<option value="SC">SC</option><option value="AR">AR</option><option value="MV">MV</option><option value="ER">ER</option><option value="DK">DK</option>' +
        "</select>" +
        '<button type="submit" class="btn-tf btn-tf--primary btn-tf--sm">Add</button>' +
        '<button type="button" class="btn-tf btn-tf--ghost btn-tf--sm" id="detail-cancel-sub">Cancel</button>' +
        "</form>"
      : '<button type="button" class="task-subtasks__add-btn" id="detail-open-add-sub">+ Add subtask...</button>';

    var allComments = task.detailComments || [];
    var hiddenCount = !detailUi.showEarlierComments && allComments.length > 2 ? allComments.length - 2 : 0;
    var visibleComments = hiddenCount > 0 ? allComments.slice(hiddenCount) : allComments;

    var earlierBtnHtml =
      hiddenCount > 0
        ? '<button type="button" class="task-comments__earlier-btn" id="detail-show-earlier">View ' + hiddenCount + " earlier comments</button>"
        : "";

    var commentsHtml = visibleComments
      .map(function (cm) {
        var name = Core.TEAM_MEMBERS[cm.authorId] || cm.authorId;
        var role = (MEMBER_TITLES[cm.authorId] && MEMBER_TITLES[cm.authorId].role) || "Team Member";
        return (
          '<article class="task-comment">' +
          '<span class="avatar-chip avatar-chip--' + cm.authorId.toLowerCase() + '">' + Core.escapeHtml(cm.authorId) + "</span>" +
          '<div class="task-comment__body-wrap">' +
          '<div class="task-comment__head">' +
          '<div><span class="task-comment__author">' + Core.escapeHtml(name) + '</span><span class="task-comment__role">' + Core.escapeHtml(role) + "</span></div>" +
          '<span class="task-comment__time">' + Core.escapeHtml(cm.time) + "</span>" +
          "</div>" +
          '<p class="task-comment__text">' + Core.escapeHtml(cm.text) + "</p>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    /* Right Rail Assignees */
    var primaryId = task.assigneeId || "SC";
    var primaryInfo = MEMBER_TITLES[primaryId] || { sub: "Primary Assignee" };
    var assigneesListHtml =
      '<div class="task-rail__assignee-card">' +
      '<div class="task-rail__assignee-left">' +
      '<span class="avatar-chip avatar-chip--' + primaryId.toLowerCase() + '">' + Core.escapeHtml(primaryId) + "</span>" +
      '<div><div class="task-rail__assignee-name">' + Core.escapeHtml(Core.TEAM_MEMBERS[primaryId] || primaryId) + '</div><div class="task-rail__assignee-sub">' + Core.escapeHtml(primaryInfo.sub) + "</div></div>" +
      "</div>" +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0060ab" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>' +
      "</div>";

    (task.secondaryAssignees || []).forEach(function (secId) {
      if (secId === primaryId) return;
      var secInfo = MEMBER_TITLES[secId] || { secondarySub: "Secondary Assignee" };
      assigneesListHtml +=
        '<div class="task-rail__assignee-card">' +
        '<div class="task-rail__assignee-left">' +
        '<span class="avatar-chip avatar-chip--' + secId.toLowerCase() + '">' + Core.escapeHtml(secId) + "</span>" +
        '<div><div class="task-rail__assignee-name">' + Core.escapeHtml(Core.TEAM_MEMBERS[secId] || secId) + '</div><div class="task-rail__assignee-sub">' + Core.escapeHtml(secInfo.secondarySub) + "</div></div>" +
        "</div>" +
        '<button type="button" class="btn-tf btn-tf--icon" data-detail-remove-sec="' + Core.escapeHtml(secId) + '" title="Remove secondary assignee" aria-label="Remove secondary assignee">\u00d7</button>' +
        "</div>";
    });

    /* Single-line button layout prevents "+ Secondary" wrapping bug */
    var addAssigneeHtml = detailUi.addingAssignee
      ? '<div class="task-rail__assign-picker">' +
        '<select id="detail-assign-select" class="tf-select-sm task-rail__assign-select">' +
        '<option value="SC">Sarah Chen (SC)</option><option value="MV">Marcus Vance (MV)</option><option value="ER">Elena Rostova (ER)</option><option value="AR">Alex Rivera (AR)</option><option value="DK">David Kim (DK)</option>' +
        "</select>" +
        '<div class="task-rail__assign-actions">' +
        '<button type="button" class="btn-tf btn-tf--primary btn-tf--sm task-rail__assign-btn text-nowrap" id="detail-assign-primary">Set Primary</button>' +
        '<button type="button" class="btn-tf btn-tf--ghost btn-tf--sm task-rail__assign-btn text-nowrap" id="detail-assign-sec">+ Secondary</button>' +
        "</div>" +
        "</div>"
      : "";

    var statusCls =
      task.status === "done"
        ? "task-rail__select--done"
        : task.status === "in-progress"
          ? "task-rail__select--progress"
          : "";
    var prioCls =
      task.priority === "Critical"
        ? "task-rail__select--critical"
        : task.priority === "High"
          ? "task-rail__select--high"
          : "";

    var railTagsHtml = (task.detailTags || [])
      .map(function (tg, idx) {
        return (
          '<span class="task-rail__tag task-rail__tag--c' + (idx % 4) + '">' +
          "<span>" + Core.escapeHtml(tg) + "</span>" +
          '<button type="button" class="task-rail__tag-remove" data-detail-remove-tag="' + idx + '" aria-label="Remove tag">\u00d7</button>' +
          "</span>"
        );
      })
      .join("");

    var addTagHtml = detailUi.addingTag
      ? '<form id="detail-add-tag-form" class="task-rail__tag-form">' +
        '<input type="text" id="detail-new-tag-input" class="tf-input task-rail__tag-input" placeholder="Tag name..." required />' +
        '<button type="submit" class="btn-tf btn-tf--primary btn-tf--sm">Add</button>' +
        "</form>"
      : "";

    detailPage.innerHTML =
      /* Sub-header */
      '<div class="task-detail-header">' +
      '<div class="task-detail-header__left">' +
      '<nav class="breadcrumbs" aria-label="Breadcrumb">' +
      '<button type="button" class="breadcrumbs__link" data-detail-close>Contoso Engineering</button>' +
      '<span class="breadcrumbs__sep" aria-hidden="true">&gt;</span>' +
      '<button type="button" class="breadcrumbs__link" data-detail-close>Projects</button>' +
      '<span class="breadcrumbs__sep" aria-hidden="true">&gt;</span>' +
      '<span class="breadcrumbs__code">PRJ-CLD-102</span>' +
      "</nav>" +
      '<h1 class="task-detail-header__title">' + Core.escapeHtml(task.id + ": " + task.title) + "</h1>" +
      '<div class="task-detail-header__sync">' +
      '<span class="task-detail-header__sync-dot" aria-hidden="true"></span>' +
      "<span>Live Sync Active \u00b7 " + Core.escapeHtml(task.updatedMeta || "Updated recently") + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="task-detail-header__right">' +
      '<div class="task-detail-header__actions">' +
      '<span class="task-detail-header__id-pill">' + Core.escapeHtml(task.id) + "</span>" +
      '<div class="dropdown-tf">' +
      '<button type="button" class="btn-tf btn-tf--icon" id="detail-more-btn" aria-label="Task options" aria-expanded="false">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"></circle><circle cx="12" cy="12" r="1.8"></circle><circle cx="19" cy="12" r="1.8"></circle></svg>' +
      "</button>" +
      '<div class="dropdown-tf__menu dropdown-tf__menu--right" id="detail-more-menu" hidden>' +
      '<button type="button" class="dropdown-tf__option" id="detail-edit-modal-btn">Edit in Quick Modal</button>' +
      '<button type="button" class="dropdown-tf__option dropdown-tf__option--danger" id="detail-delete-btn">Delete Task</button>' +
      "</div>" +
      "</div>" +
      '<button type="button" class="btn-tf btn-tf--icon" id="detail-close-btn" title="Close Task Details (Esc)" aria-label="Close Task Details">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
      "</button>" +
      "</div>" +
      '<div class="task-detail-header__alloc tabular-nums">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' +
      '<span id="detail-alloc-label">' + (task.estimatedHours || 24) + "h allocation</span>" +
      "</div>" +
      "</div>" +
      "</div>" +
      /* Two-Column Body */
      '<div class="task-detail-body">' +
      '<div class="task-detail-main">' +
      "<div>" +
      '<div class="task-detail-main__cats">' + categoriesHtml + "</div>" +
      '<h2 class="task-detail-main__title">' + Core.escapeHtml(task.title) + "</h2>" +
      '<p class="task-detail-main__subtitle">' + Core.escapeHtml(task.detailSubtitle || "") + "</p>" +
      "</div>" +
      /* Description Section */
      '<section class="task-detail-section">' +
      '<div class="task-detail-section__head">' +
      '<h3 class="task-detail-section__title">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>' +
      "<span>Description</span>" +
      "</h3>" +
      '<div class="task-rte" role="toolbar" aria-label="Description formatting">' +
      '<button type="button" class="task-rte__btn" data-rte="bold" title="Bold"><strong>B</strong></button>' +
      '<button type="button" class="task-rte__btn" data-rte="italic" title="Italic"><em>I</em></button>' +
      '<button type="button" class="task-rte__btn" data-rte="code" title="Inline code">&lt;&gt;</button>' +
      '<button type="button" class="task-rte__btn" data-rte="edit" title="Edit description">\u270e</button>' +
      "</div>" +
      "</div>" +
      descSectionHtml +
      codeHtml +
      "</section>" +
      /* Subtasks & Acceptance Criteria Section */
      '<section class="task-detail-section">' +
      '<div class="task-detail-section__head">' +
      '<h3 class="task-detail-section__title">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>' +
      "<span>Subtasks &amp; Acceptance Criteria</span>" +
      "</h3>" +
      '<div class="task-subtasks__meta tabular-nums">' +
      "<span>" + subDone + " of " + subTotal + " completed (" + subPct + "%)</span>" +
      '<div class="task-subtasks__bar"><div class="task-subtasks__bar-fill" style="width:' + subPct + '%"></div></div>' +
      "</div>" +
      "</div>" +
      '<div class="task-subtasks__list">' + subtasksHtml + "</div>" +
      addSubHtml +
      "</section>" +
      /* Comments Section */
      '<section class="task-detail-section">' +
      '<div class="task-detail-section__head">' +
      '<h3 class="task-detail-section__title">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>' +
      '<span class="tabular-nums">Comments (' + allComments.length + ")</span>" +
      "</h3>" +
      "</div>" +
      '<div class="task-comments__list">' +
      earlierBtnHtml +
      commentsHtml +
      "</div>" +
      '<form class="task-composer" id="detail-comment-form">' +
      '<textarea id="detail-comment-input" class="task-composer__input" placeholder="Write a comment or mention team members with @..."></textarea>' +
      '<div class="task-composer__foot">' +
      '<div class="task-composer__icons">' +
      '<button type="button" class="task-rte__btn" id="detail-mention-btn" title="Mention teammate">@</button>' +
      "</div>" +
      '<button type="submit" class="btn-tf btn-tf--primary btn-tf--sm">Post Comment &gt;</button>' +
      "</div>" +
      "</form>" +
      "</section>" +
      "</div>" +
      /* Right Metadata Rail */
      '<aside class="task-rail" aria-label="Task metadata">' +
      '<div class="task-rail__block">' +
      '<span class="task-rail__label">WORKFLOW STATUS</span>' +
      '<div class="task-rail__status-row">' +
      '<select id="detail-status-select" class="task-rail__select ' + statusCls + '" aria-label="Workflow status">' +
      '<option value="todo"' + (task.status === "todo" ? " selected" : "") + ">To Do</option>" +
      '<option value="in-progress"' + (task.status === "in-progress" ? " selected" : "") + ">\u25cf In Progress</option>" +
      '<option value="in-review"' + (task.status === "in-review" ? " selected" : "") + ">In Review</option>" +
      '<option value="done"' + (task.status === "done" ? " selected" : "") + ">\u2713 Done</option>" +
      "</select>" +
      '<select id="detail-prio-select" class="task-rail__select ' + prioCls + '" aria-label="Task priority">' +
      '<option value="Critical"' + (task.priority === "Critical" ? " selected" : "") + ">\u2691 Critical (P1)</option>" +
      '<option value="High"' + (task.priority === "High" ? " selected" : "") + ">\u2691 High (P2)</option>" +
      '<option value="Medium"' + (task.priority === "Medium" ? " selected" : "") + ">Medium (P3)</option>" +
      '<option value="Low"' + (task.priority === "Low" ? " selected" : "") + ">Low (P4)</option>" +
      "</select>" +
      "</div>" +
      "</div>" +
      '<div class="task-rail__block">' +
      '<div class="task-rail__head">' +
      '<span class="task-rail__label">ASSIGNEES</span>' +
      '<button type="button" class="btn-tf btn-tf--link" id="detail-toggle-assign">+ Add Assignee</button>' +
      "</div>" +
      assigneesListHtml +
      addAssigneeHtml +
      '<div class="task-rail__reporter">' +
      "<span>Reporter</span>" +
      '<span class="task-rail__reporter-val"><span class="avatar-chip avatar-chip--xs avatar-chip--' + (task.reporterId || "AR").toLowerCase() + '">' + Core.escapeHtml(task.reporterId || "AR") + "</span><span>" + Core.escapeHtml(Core.TEAM_MEMBERS[task.reporterId || "AR"]) + "</span></span>" +
      "</div>" +
      "</div>" +
      '<div class="task-rail__block">' +
      '<span class="task-rail__label">PLANNING &amp; ESTIMATION</span>' +
      '<div class="task-rail__slider-row">' +
      "<span>Estimated Hours</span>" +
      '<span id="detail-hours-val" class="tabular-nums">' + (task.estimatedHours || 24) + "h</span>" +
      "</div>" +
      '<input type="range" id="detail-hours-range" class="task-rail__range" min="2" max="60" step="2" value="' + (task.estimatedHours || 24) + '" aria-label="Estimated hours" />' +
      "</div>" +
      '<div class="task-rail__block">' +
      '<span class="task-rail__label">MILESTONES</span>' +
      '<div class="task-rail__milestones">' +
      '<div class="task-rail__ms-row">' +
      '<span class="task-rail__ms-key">Due Date</span>' +
      '<input type="date" id="detail-due-input" class="task-rail__date-input tabular-nums" value="' + Core.escapeHtml(task.detailDueIso || task.endDate || "2025-10-25") + '" title="' + Core.escapeHtml(Core.formatFullDateWithYear(task.detailDueIso || task.endDate || "2025-10-25")) + '" />' +
      "</div>" +
      '<div class="task-rail__ms-row">' +
      '<span class="task-rail__ms-key">Start Date</span>' +
      '<span class="task-rail__ms-val tabular-nums">' + Core.escapeHtml(task.detailStartLabel || "Oct 14, 09:30 UTC") + "</span>" +
      "</div>" +
      '<div class="task-rail__ms-row">' +
      '<span class="task-rail__ms-key">Created</span>' +
      '<span class="task-rail__ms-val tabular-nums">' + Core.escapeHtml(task.detailCreatedLabel || "Oct 14, 09:30 UTC") + "</span>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="task-rail__block">' +
      '<div class="task-rail__head">' +
      '<span class="task-rail__label">TAGS &amp; LABELS</span>' +
      '<button type="button" class="btn-tf btn-tf--link" id="detail-toggle-add-tag">+ Add</button>' +
      "</div>" +
      '<div class="task-rail__tags">' + railTagsHtml + "</div>" +
      addTagHtml +
      "</div>" +
      "</aside>" +
      "</div>";
  }

  /* ========================================================================
     Task Details Event Bindings
     ======================================================================== */
  function bindTaskDetailInteractions() {
    var detailPage = document.getElementById("page-task-detail");
    if (!detailPage) return;

    detailPage.addEventListener("click", function (e) {
      var state = Core.getState();
      var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
      if (!task) return;

      if (e.target.closest("#detail-close-btn") || e.target.closest("[data-detail-close]")) {
        Core.closeTaskDetail();
        return;
      }

      if (e.target.closest("#detail-more-btn")) {
        e.stopPropagation();
        var menu = document.getElementById("detail-more-menu");
        if (menu) {
          var willOpen = menu.hidden;
          Core.closeAllPopovers(willOpen ? menu : null);
          menu.hidden = !willOpen;
        }
        return;
      }

      if (e.target.closest("#detail-edit-modal-btn")) {
        Core.closeAllPopovers();
        Core.openModal({ task: task });
        return;
      }

      if (e.target.closest("#detail-delete-btn")) {
        Core.closeAllPopovers();
        var delId = task.id;
        state.tasks = state.tasks.filter(function (t) { return t.id !== delId; });
        Core.saveState();
        Core.closeTaskDetail();
        Core.showToast("Deleted " + delId);
        return;
      }

      if (e.target.closest("#detail-copy-code") && task.detailCode) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(task.detailCode);
        }
        Core.showToast("Terraform snippet copied to clipboard");
        return;
      }

      var rteBtn = e.target.closest("[data-rte]");
      if (rteBtn) {
        var action = rteBtn.getAttribute("data-rte");
        if (!detailUi.editingDesc) {
          detailUi.editingDesc = true;
          renderTaskDetail();
        }
        var ta = document.getElementById("detail-desc-textarea");
        if (ta) {
          ta.focus();
          if (action !== "edit") {
            var wrap = action === "bold" ? "**" : action === "italic" ? "*" : "`";
            var start = ta.selectionStart;
            var end = ta.selectionEnd;
            var selected = ta.value.slice(start, end) || "text";
            ta.value = ta.value.slice(0, start) + wrap + selected + wrap + ta.value.slice(end);
          }
        }
        return;
      }

      if (e.target.closest("#detail-desc-view")) {
        detailUi.editingDesc = true;
        renderTaskDetail();
        var editTa = document.getElementById("detail-desc-textarea");
        if (editTa) editTa.focus();
        return;
      }

      if (e.target.closest("#detail-desc-cancel")) {
        detailUi.editingDesc = false;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-desc-save")) {
        var taSave = document.getElementById("detail-desc-textarea");
        if (taSave) {
          task.detailDescription = taSave.value.trim() || task.detailDescription;
          task.updatedMeta = "Updated just now by Alex Rivera";
          detailUi.editingDesc = false;
          Core.saveState();
          renderTaskDetail();
          Core.showToast("Description updated");
        }
        return;
      }

      var subToggle = e.target.closest("[data-detail-sub-toggle]");
      if (subToggle) {
        var sid = subToggle.getAttribute("data-detail-sub-toggle");
        var subObj = (task.detailSubtasks || []).find(function (s) { return s.id === sid; });
        if (subObj) {
          subObj.done = !subObj.done;
          syncTaskFromSubtasks(task);
          task.updatedMeta = "Updated just now by Alex Rivera";
          Core.saveState();
          renderTaskDetail();
        }
        return;
      }

      if (e.target.closest("#detail-open-add-sub")) {
        detailUi.addingSubtask = true;
        renderTaskDetail();
        var subInp = document.getElementById("detail-new-sub-text");
        if (subInp) subInp.focus();
        return;
      }

      if (e.target.closest("#detail-cancel-sub")) {
        detailUi.addingSubtask = false;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-show-earlier")) {
        detailUi.showEarlierComments = true;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-mention-btn")) {
        var cmInp = document.getElementById("detail-comment-input");
        if (cmInp) {
          cmInp.value += (cmInp.value && !cmInp.value.endsWith(" ") ? " " : "") + "@Sarah Chen ";
          cmInp.focus();
        }
        return;
      }

      if (e.target.closest("#detail-toggle-assign")) {
        detailUi.addingAssignee = !detailUi.addingAssignee;
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-assign-primary")) {
        var sel = document.getElementById("detail-assign-select");
        if (sel) {
          task.assigneeId = sel.value;
          task.updatedMeta = "Updated just now by Alex Rivera";
          detailUi.addingAssignee = false;
          Core.saveState();
          renderTaskDetail();
          Core.showToast("Primary assignee updated");
        }
        return;
      }

      if (e.target.closest("#detail-assign-sec")) {
        var secSel = document.getElementById("detail-assign-select");
        if (secSel) {
          task.secondaryAssignees = task.secondaryAssignees || [];
          if (secSel.value !== task.assigneeId && task.secondaryAssignees.indexOf(secSel.value) === -1) {
            task.secondaryAssignees.push(secSel.value);
          }
          detailUi.addingAssignee = false;
          Core.saveState();
          renderTaskDetail();
        }
        return;
      }

      var remSec = e.target.closest("[data-detail-remove-sec]");
      if (remSec) {
        var rId = remSec.getAttribute("data-detail-remove-sec");
        task.secondaryAssignees = (task.secondaryAssignees || []).filter(function (id) { return id !== rId; });
        Core.saveState();
        renderTaskDetail();
        return;
      }

      if (e.target.closest("#detail-toggle-add-tag")) {
        detailUi.addingTag = !detailUi.addingTag;
        renderTaskDetail();
        var tInp = document.getElementById("detail-new-tag-input");
        if (tInp) tInp.focus();
        return;
      }

      var remTag = e.target.closest("[data-detail-remove-tag]");
      if (remTag) {
        var idx = parseInt(remTag.getAttribute("data-detail-remove-tag"), 10);
        if (!isNaN(idx) && task.detailTags) {
          task.detailTags.splice(idx, 1);
          task.tags = task.detailTags.slice(0, 2);
          Core.saveState();
          renderTaskDetail();
        }
      }
    });

    detailPage.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var subToggle = e.target.closest("[data-detail-sub-toggle]");
        if (subToggle) {
          e.preventDefault();
          subToggle.click();
        }
      }
    });

    detailPage.addEventListener("change", function (e) {
      var state = Core.getState();
      var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
      if (!task) return;

      if (e.target.id === "detail-status-select") {
        task.status = e.target.value;
        if (task.status === "done") {
          task.overdue = false;
          task.ganttProgress = 100;
          task.ganttVisual = "done";
        } else if (task.status === "in-progress") {
          task.ganttVisual = "progress";
          syncTaskFromSubtasks(task);
        } else {
          task.ganttVisual = "planned";
        }
        task.updatedMeta = "Updated just now by Alex Rivera";
        Core.saveState();
        renderTaskDetail();
        Core.showToast("Status changed to " + task.status);
        return;
      }

      if (e.target.id === "detail-prio-select") {
        task.priority = e.target.value;
        task.updatedMeta = "Updated just now by Alex Rivera";
        Core.saveState();
        renderTaskDetail();
        Core.showToast("Priority set to " + task.priority);
        return;
      }

      if (e.target.id === "detail-due-input" && e.target.value) {
        task.detailDueIso = e.target.value;
        task.endDate = e.target.value;
        task.dueLabel = Core.formatShortDate(e.target.value);
        task.updatedMeta = "Updated just now by Alex Rivera";
        Core.saveState();
        renderTaskDetail();
        Core.showToast("Due date updated");
      }
    });

    detailPage.addEventListener("input", function (e) {
      if (e.target.id === "detail-hours-range") {
        var state = Core.getState();
        var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
        if (!task) return;
        task.estimatedHours = parseInt(e.target.value, 10) || 24;
        var valEl = document.getElementById("detail-hours-val");
        var allocEl = document.getElementById("detail-alloc-label");
        if (valEl) valEl.textContent = task.estimatedHours + "h";
        if (allocEl) allocEl.textContent = task.estimatedHours + "h allocation";
        Core.saveState();
      }
    });

    detailPage.addEventListener("submit", function (e) {
      var state = Core.getState();
      var task = state.tasks.find(function (t) { return t.id === state.activeDetailTaskId; });
      if (!task) return;

      if (e.target.id === "detail-add-sub-form") {
        e.preventDefault();
        var subText = document.getElementById("detail-new-sub-text").value.trim();
        var subAss = document.getElementById("detail-new-sub-assignee").value;
        if (!subText) return;
        task.detailSubtasks = task.detailSubtasks || [];
        task.detailSubtasks.push({
          id: "st-" + Date.now(),
          text: subText,
          assigneeId: subAss,
          done: false
        });
        syncTaskFromSubtasks(task);
        detailUi.addingSubtask = false;
        task.updatedMeta = "Updated just now by Alex Rivera";
        Core.saveState();
        renderTaskDetail();
        return;
      }

      if (e.target.id === "detail-comment-form") {
        e.preventDefault();
        var cInp = document.getElementById("detail-comment-input");
        var cText = cInp ? cInp.value.trim() : "";
        if (!cText) return;
        task.detailComments = task.detailComments || [];
        task.detailComments.push({
          id: "c-" + Date.now(),
          authorId: "AR",
          time: "Just now",
          text: cText
        });
        task.commentsCount = task.detailComments.length;
        task.updatedMeta = "Updated just now by Alex Rivera";
        Core.saveState();
        renderTaskDetail();
        Core.showToast("Comment posted");
        return;
      }

      if (e.target.id === "detail-add-tag-form") {
        e.preventDefault();
        var tagInp = document.getElementById("detail-new-tag-input");
        var tg = tagInp ? tagInp.value.trim() : "";
        if (!tg) return;
        task.detailTags = task.detailTags || [];
        if (task.detailTags.indexOf(tg) === -1) task.detailTags.push(tg);
        task.tags = task.detailTags.slice(0, 2);
        detailUi.addingTag = false;
        Core.saveState();
        renderTaskDetail();
      }
    });
  }

  Core.registerRenderer("task-details", renderTaskDetail);
  Core.registerEscapeHandler(function () {
    if (Core.getCurrentPageKind() === "task-details") {
      Core.closeTaskDetail();
      return true;
    }
    return false;
  });

  window.TaskFlowTaskDetails = { render: renderTaskDetail };

  document.addEventListener("DOMContentLoaded", bindTaskDetailInteractions);
})();
