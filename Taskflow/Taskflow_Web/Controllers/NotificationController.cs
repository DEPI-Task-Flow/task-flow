using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Notifications;

namespace Taskflow_Web.Controllers
{
    public class NotificationController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public NotificationController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> Index(
            int? workspaceId = null,
            string tab = "all",
            string type = "all",
            int days = 7)
        {
            var currentUserId = _userManager.GetUserId(User);
            var historyDays = days >= 30 ? 30 : 7;
            var activeTab = string.Equals(tab, "unread", StringComparison.OrdinalIgnoreCase) ? "unread" : "all";
            var activeType = string.IsNullOrWhiteSpace(type) ? "all" : type.Trim().ToLowerInvariant();

            var memberships = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.UserId == currentUserId && wm.InvitationStatus == "Active",
                includeProperties: "Workspace"
            )).ToList();

            var pendingInvites = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.UserId == currentUserId && wm.InvitationStatus == "Pending",
                includeProperties: "Workspace"
            ))
            .Where(wm => wm.Workspace != null)
            .Select(wm => new PendingWorkspaceInviteVM
            {
                WorkspaceId = wm.WorkspaceId,
                WorkspaceName = wm.Workspace.Name,
                Role = wm.Role,
                InvitedAt = wm.JoinedAt
            })
            .ToList();

            var activeMembership = workspaceId.HasValue
                ? memberships.FirstOrDefault(m => m.WorkspaceId == workspaceId.Value)
                : memberships.OrderBy(m => m.WorkspaceId).FirstOrDefault();

            var workspaceIds = memberships.Select(m => m.WorkspaceId).ToHashSet();
            var activeProjectsCount = workspaceIds.Count > 0
                ? await _unitOfWork.Projects.CountAsync(p => workspaceIds.Contains(p.WorkspaceId))
                : 0;

            var now = DateTime.UtcNow;
            var today = now.Date;
            var yesterday = today.AddDays(-1);
            var weekCutoff = today.AddDays(-7);
            var cutoff = today.AddDays(-historyDays);

            var allNotifications = (await _unitOfWork.Notifications.GetAllAsync(
                filter: n => n.RecipientUserId == currentUserId && n.CreatedAt >= cutoff,
                includeProperties: "TaskItem.Project,Project"
            ))
            .OrderByDescending(n => n.CreatedAt)
            .ToList();

            var allCount = allNotifications.Count;
            var unreadCount = allNotifications.Count(n => !n.IsRead);

            IEnumerable<Notification> filtered = allNotifications;

            if (activeTab == "unread")
            {
                filtered = filtered.Where(n => !n.IsRead);
            }

            if (activeType != "all")
            {
                filtered = filtered.Where(n => NormalizeType(n.Type) == activeType);
            }

            var mappedItems = filtered.Select(n =>
            {
                var createdDate = n.CreatedAt.Date;
                var groupKey = createdDate >= today
                    ? "today"
                    : createdDate == yesterday
                        ? "yesterday"
                        : createdDate >= weekCutoff
                            ? "earlier"
                            : "older";

                var project = n.Project ?? n.TaskItem?.Project;
                string referenceKey = n.TaskItem != null
                    ? $"{project?.KeyPrefix ?? "TSK"}-{n.TaskItem.Id}"
                    : project?.KeyPrefix;

                string contextLabel = project != null
                    ? $"{project.KeyPrefix} · {project.Name}"
                    : activeMembership?.Workspace?.Name;

                var rawMessage = n.Message ?? string.Empty;
                string mainMessage = rawMessage;
                string quote = null;
                var nlIndex = rawMessage.IndexOf('\n');
                if (nlIndex > 0)
                {
                    mainMessage = rawMessage[..nlIndex].Trim();
                    quote = rawMessage[(nlIndex + 1)..].Trim();
                }

                return new NotificationItemVM
                {
                    Id = n.Id,
                    GroupKey = groupKey,
                    TypeSlug = NormalizeType(n.Type),
                    IsRead = n.IsRead,
                    Title = n.Title,
                    Message = mainMessage,
                    Quote = quote,
                    ReferenceKey = referenceKey,
                    ContextLabel = contextLabel,
                    RelativeTime = FormatNotificationTime(n.CreatedAt, now),
                    TaskId = n.TaskItemId
                };
            }).ToList();

            var groupDefinitions = new (string Key, string Title)[]
            {
                ("today", "TODAY"),
                ("yesterday", "YESTERDAY"),
                ("earlier", "EARLIER THIS WEEK"),
                ("older", "OLDER HISTORY (30 DAYS)")
            };

            var groups = groupDefinitions
                .Select(g => new NotificationGroupVM
                {
                    Key = g.Key,
                    Title = g.Title,
                    Items = mappedItems.Where(i => i.GroupKey == g.Key).ToList()
                })
                .Where(g => g.Items.Count > 0)
                .ToList();

            var vm = new NotificationsIndexVM
            {
                ActiveWorkspace = activeMembership?.Workspace,
                CurrentUserRole = activeMembership?.Role ?? "Member",
                ActiveTab = activeTab,
                TypeFilter = activeType,
                HistoryDays = historyDays,
                AllCount = allCount,
                UnreadCount = unreadCount,
                VisibleCount = mappedItems.Count,
                ActiveProjectsCount = activeProjectsCount,
                PendingInvites = pendingInvites,
                Groups = groups
            };

            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AcceptWorkspaceInvite(int workspaceId)
        {
            var currentUserId = _userManager.GetUserId(User);

            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == currentUserId &&
                      wm.InvitationStatus == "Pending",
                includeProperties: "Workspace",
                tracked: true);

            if (membership == null) return NotFound();

            membership.InvitationStatus = "Active";
            membership.JoinedAt = DateTime.UtcNow;
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"You joined {membership.Workspace?.Name ?? "the workspace"}.";
            return RedirectToAction("Index", "Workspace", new { workspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeclineWorkspaceInvite(int workspaceId)
        {
            var currentUserId = _userManager.GetUserId(User);

            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == currentUserId &&
                      wm.InvitationStatus == "Pending",
                tracked: true);

            if (membership == null) return NotFound();

            _unitOfWork.WorkspaceMembers.Remove(membership);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Workspace invitation declined.";
            return RedirectToAction(nameof(Index));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ToggleRead(int id)
        {
            var currentUserId = _userManager.GetUserId(User);

            var notification = await _unitOfWork.Notifications.GetAsync(
                n => n.Id == id && n.RecipientUserId == currentUserId,
                tracked: true);

            if (notification == null) return NotFound();

            notification.IsRead = !notification.IsRead;
            await _unitOfWork.SaveAsync();

            var unreadCount = await _unitOfWork.Notifications.CountAsync(
                n => n.RecipientUserId == currentUserId && !n.IsRead);

            return Ok(new
            {
                success = true,
                isRead = notification.IsRead,
                unreadCount
            });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> MarkGroupRead(
            string groupKey,
            int? workspaceId = null,
            string tab = "all",
            string type = "all",
            int days = 7)
        {
            var currentUserId = _userManager.GetUserId(User);
            var today = DateTime.UtcNow.Date;
            var yesterday = today.AddDays(-1);
            var weekCutoff = today.AddDays(-7);

            var unreadItems = (await _unitOfWork.Notifications.GetAllAsync(
                filter: n => n.RecipientUserId == currentUserId && !n.IsRead,
                tracked: true
            )).ToList();

            var targetItems = unreadItems.Where(n =>
            {
                var d = n.CreatedAt.Date;
                return groupKey switch
                {
                    "today" => d >= today,
                    "yesterday" => d == yesterday,
                    "earlier" => d < yesterday && d >= weekCutoff,
                    "older" => d < weekCutoff,
                    _ => false
                };
            });

            foreach (var item in targetItems)
            {
                item.IsRead = true;
            }

            await _unitOfWork.SaveAsync();
            return RedirectToAction(nameof(Index), new { workspaceId, tab, type, days });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> MarkAllRead(
            int? workspaceId = null,
            string tab = "all",
            string type = "all",
            int days = 7)
        {
            var currentUserId = _userManager.GetUserId(User);

            var unreadItems = (await _unitOfWork.Notifications.GetAllAsync(
                filter: n => n.RecipientUserId == currentUserId && !n.IsRead,
                tracked: true
            )).ToList();

            foreach (var item in unreadItems)
            {
                item.IsRead = true;
            }

            await _unitOfWork.SaveAsync();
            TempData["Success"] = "All notifications marked as read.";

            return RedirectToAction(nameof(Index), new { workspaceId, tab, type, days });
        }

        private static string NormalizeType(string type)
        {
            if (string.IsNullOrWhiteSpace(type)) return "status";
            var slug = type.Trim().ToLowerInvariant();
            return slug switch
            {
                "assignment" or "assigned" or "taskassigned" => "assignment",
                "mention" or "mentioned" => "mention",
                "deadline" or "overdue" or "reminder" => "deadline",
                "status" or "statuschange" or "moved" => "status",
                "resolved" or "completed" => "resolved",
                "comment" or "reply" => "comment",
                "milestone" => "milestone",
                _ => "status"
            };
        }

        private static string FormatNotificationTime(DateTime utcDate, DateTime now)
        {
            var span = now - utcDate;
            if (span.TotalMinutes < 1) return "Just now";
            if (span.TotalMinutes < 60) return $"{(int)span.TotalMinutes} mins ago";
            if (utcDate.Date == now.Date) return $"{Math.Max(1, (int)span.TotalHours)} hours ago";
            if (utcDate.Date == now.Date.AddDays(-1)) return $"Yesterday at {utcDate:h:mm tt}";
            if (span.TotalDays < 30) return $"{Math.Max(2, (int)span.TotalDays)} days ago";
            return utcDate.ToString("MMM dd, yyyy");
        }
    }
}