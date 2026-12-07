using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Tasks;

namespace Taskflow_Web.Controllers
{
    public class TaskController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        private static readonly string[] ValidPriorities = { "Critical", "High", "Medium", "Low" };

        public TaskController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> Details(int id)
        {
            var currentUserId = _userManager.GetUserId(User);

            var task = await _unitOfWork.TaskItems.GetAsync(
                filter: t => t.Id == id && !t.IsArchived,
                includeProperties: "Project.Workspace,Project.Boards.Columns,BoardColumn,CreatedBy,Assignments.User,Subtasks,TaskLabels.Label,Comments.Author");

            if (task == null) return NotFound();

            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == task.Project.WorkspaceId &&
                      wm.UserId == currentUserId &&
                      wm.InvitationStatus == "Active");

            if (membership == null) return Forbid();

            var workspaceMemberships = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.WorkspaceId == task.Project.WorkspaceId && wm.InvitationStatus == "Active",
                includeProperties: "User"
            )).ToList();

            var roleByUserId = workspaceMemberships.ToDictionary(wm => wm.UserId, wm => wm.Role);

            var assignedIds = task.Assignments.Select(a => a.UserId).ToHashSet();
            var availableMembers = workspaceMemberships
                .Where(wm => wm.User != null && !assignedIds.Contains(wm.UserId))
                .Select(wm => wm.User)
                .OrderBy(u => u.FullName)
                .ToList();

            var board = task.Project.Boards.OrderBy(b => b.Id).FirstOrDefault();
            var columns = board?.Columns.OrderBy(c => c.PositionOrder).ToList() ?? new List<BoardColumn>();

            var now = DateTime.UtcNow;
            var isDone = string.Equals(task.BoardColumn?.Name ?? task.Status, "Done", StringComparison.OrdinalIgnoreCase);

            var assignees = task.Assignments
                .Where(a => a.User != null)
                .OrderBy(a => a.AssignedAt)
                .Select((a, index) => new TaskAssigneeVM
                {
                    UserId = a.UserId,
                    FullName = a.User.FullName,
                    Initials = GetInitials(a.User.FullName),
                    AvatarVariant = GetAvatarVariant(a.UserId),
                    IsPrimary = index == 0,
                    RoleLabel = $"{(index == 0 ? "Primary" : "Secondary")} · {(roleByUserId.TryGetValue(a.UserId, out var r) ? r : "Member")}"
                })
                .ToList();

            var comments = task.Comments
                .OrderBy(c => c.CreatedAt)
                .Select(c =>
                {
                    var authorName = c.Author?.FullName ?? "Team Member";
                    return new TaskCommentVM
                    {
                        Id = c.Id,
                        AuthorId = c.AuthorId,
                        AuthorName = authorName,
                        AuthorInitials = GetInitials(authorName),
                        AvatarVariant = GetAvatarVariant(c.AuthorId),
                        AuthorRole = roleByUserId.TryGetValue(c.AuthorId, out var r) ? r : "Member",
                        Content = c.Content,
                        RelativeTime = FormatRelativeTime(c.CreatedAt, now),
                        CanDelete = c.AuthorId == currentUserId || membership.Role == "Owner" || membership.Role == "Admin"
                    };
                })
                .ToList();

            var lastComment = task.Comments.OrderByDescending(c => c.CreatedAt).FirstOrDefault();
            var lastActivityLabel = lastComment != null
                ? $"Updated {FormatRelativeTime(lastComment.CreatedAt, now)} by {lastComment.Author?.FullName ?? "Team"}"
                : $"Created {FormatRelativeTime(task.CreatedAt, now)} by {task.CreatedBy?.FullName ?? "Owner"}";

            var isProjectOwner = membership.Role == "Owner" || task.Project.CreatedById == currentUserId;

            var vm = new TaskDetailVM
            {
                Id = task.Id,
                TaskKey = $"{task.Project.KeyPrefix}-{task.Id}",
                Title = task.Title,
                Description = task.Description,
                BoardColumnId = task.BoardColumnId,
                Status = task.BoardColumn?.Name ?? task.Status,
                Priority = string.IsNullOrWhiteSpace(task.Priority) ? "Medium" : task.Priority,
                EstimatedHours = task.EstimatedHours ?? 0,
                StartDate = task.StartDate,
                DueDate = task.DueDate,
                CreatedAt = task.CreatedAt,
                IsOverdue = !isDone && task.DueDate.HasValue && task.DueDate.Value.Date < now.Date,
                ReporterName = task.CreatedBy?.FullName ?? "Unknown",
                ReporterInitials = GetInitials(task.CreatedBy?.FullName),
                ReporterAvatarVariant = GetAvatarVariant(task.CreatedById),
                LastActivityLabel = lastActivityLabel,
                Workspace = task.Project.Workspace,
                Project = task.Project,
                Columns = columns,
                AvailableMembers = availableMembers,
                Assignees = assignees,
                Subtasks = task.Subtasks
                    .OrderBy(s => s.Id)
                    .Select(s => new TaskSubtaskVM
                    {
                        Id = s.Id,
                        Title = s.Title,
                        IsCompleted = s.IsCompleted
                    })
                    .ToList(),
                Comments = comments,
                Labels = task.TaskLabels
                    .Where(tl => tl.Label != null)
                    .Select(tl => new TaskLabelVM
                    {
                        LabelId = tl.LabelId,
                        Name = tl.Label.Name,
                        ColorHex = tl.Label.ColorHex
                    })
                    .ToList(),
                CurrentUserRole = membership.Role,
                CanChangeStatus = isProjectOwner,
                CanEditDescription = isProjectOwner || membership.Role == "Admin"
            };

            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateDescription(int id, string description)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == id && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await CanEditDescriptionAsync(task.Project)) return Forbid();

            task.Description = description?.Trim();
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Description updated.";
            return RedirectToAction(nameof(Details), new { id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateStatus(int id, int boardColumnId)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == id && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await IsProjectOwnerAsync(task.Project)) return Forbid();

            var column = await _unitOfWork.BoardColumns.GetAsync(
                c => c.Id == boardColumnId,
                includeProperties: "Board");

            if (column == null || column.Board.ProjectId != task.ProjectId)
            {
                TempData["Error"] = "Invalid status column.";
                return RedirectToAction(nameof(Details), new { id });
            }

            task.BoardColumnId = column.Id;
            task.Status = column.Name;
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Status changed to {column.Name}.";
            return RedirectToAction(nameof(Details), new { id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdatePriority(int id, string priority)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == id && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await IsProjectOwnerAsync(task.Project)) return Forbid();

            if (!ValidPriorities.Contains(priority))
            {
                TempData["Error"] = "Invalid priority value.";
                return RedirectToAction(nameof(Details), new { id });
            }

            task.Priority = priority;
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Priority set to {priority}.";
            return RedirectToAction(nameof(Details), new { id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateDueDate(int id, DateTime? dueDate)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == id && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await CanEditWorkspaceAsync(task.Project.WorkspaceId)) return Forbid();

            task.DueDate = dueDate;
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Due date updated.";
            return RedirectToAction(nameof(Details), new { id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateEstimatedHours(int id, decimal estimatedHours)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == id && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await CanEditWorkspaceAsync(task.Project.WorkspaceId)) return Forbid();

            task.EstimatedHours = Math.Clamp(estimatedHours, 0, 200);
            await _unitOfWork.SaveAsync();

            return Ok(new { success = true, estimatedHours = task.EstimatedHours });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> EditModal(EditTaskModalVM model)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == model.Id && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await CanEditWorkspaceAsync(task.Project.WorkspaceId)) return Forbid();

            if (!ModelState.IsValid)
            {
                TempData["Error"] = "Please provide a valid task title.";
                return RedirectToAction(nameof(Details), new { id = model.Id });
            }

            if (await IsProjectOwnerAsync(task.Project))
            {
                var column = await _unitOfWork.BoardColumns.GetAsync(
                    c => c.Id == model.BoardColumnId,
                    includeProperties: "Board");

                if (column != null && column.Board.ProjectId == task.ProjectId)
                {
                    task.BoardColumnId = column.Id;
                    task.Status = column.Name;
                }

                if (ValidPriorities.Contains(model.Priority))
                {
                    task.Priority = model.Priority;
                }
            }

            task.Title = model.Title.Trim();
            task.StartDate = model.StartDate;
            task.DueDate = model.DueDate;
            if (model.EstimatedHours.HasValue)
            {
                task.EstimatedHours = Math.Clamp(model.EstimatedHours.Value, 0, 200);
            }

            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Task updated.";
            return RedirectToAction(nameof(Details), new { id = task.Id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddSubtask(int taskId, string title)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == taskId && !t.IsArchived,
                includeProperties: "Project");

            if (task == null) return NotFound();
            if (!await CanEditWorkspaceAsync(task.Project.WorkspaceId)) return Forbid();

            if (string.IsNullOrWhiteSpace(title))
            {
                TempData["Error"] = "Subtask title cannot be empty.";
                return RedirectToAction(nameof(Details), new { id = taskId });
            }

            await _unitOfWork.Subtasks.AddAsync(new Subtask
            {
                TaskItemId = taskId,
                Title = title.Trim(),
                IsCompleted = false
            });

            await _unitOfWork.SaveAsync();

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ToggleSubtask(int subtaskId)
        {
            var subtask = await _unitOfWork.Subtasks.GetAsync(
                s => s.Id == subtaskId,
                includeProperties: "TaskItem.Project",
                tracked: true);

            if (subtask == null) return NotFound();
            if (!await CanEditWorkspaceAsync(subtask.TaskItem.Project.WorkspaceId)) return Forbid();

            subtask.IsCompleted = !subtask.IsCompleted;
            await _unitOfWork.SaveAsync();

            var allSubtasks = (await _unitOfWork.Subtasks.GetAllAsync(
                s => s.TaskItemId == subtask.TaskItemId)).ToList();

            var done = allSubtasks.Count(s => s.IsCompleted);
            var total = allSubtasks.Count;
            var pct = total > 0 ? (int)Math.Round(done * 100.0 / total) : 0;

            return Ok(new
            {
                success = true,
                isCompleted = subtask.IsCompleted,
                done,
                total,
                percent = pct
            });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteSubtask(int subtaskId)
        {
            var subtask = await _unitOfWork.Subtasks.GetAsync(
                s => s.Id == subtaskId,
                includeProperties: "TaskItem.Project",
                tracked: true);

            if (subtask == null) return NotFound();
            if (!await CanEditWorkspaceAsync(subtask.TaskItem.Project.WorkspaceId)) return Forbid();

            var taskId = subtask.TaskItemId;
            _unitOfWork.Subtasks.Remove(subtask);
            await _unitOfWork.SaveAsync();

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddAssignee(int taskId, string userId)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == taskId && !t.IsArchived,
                includeProperties: "Project");

            if (task == null) return NotFound();
            if (!await CanManageAssigneesAsync(task.Project.WorkspaceId)) return Forbid();

            var isMember = await _unitOfWork.WorkspaceMembers.AnyAsync(
                wm => wm.WorkspaceId == task.Project.WorkspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            var alreadyAssigned = await _unitOfWork.TaskAssignments.AnyAsync(
                a => a.TaskItemId == taskId && a.UserId == userId);

            if (isMember && !alreadyAssigned)
            {
                var currentUserId = _userManager.GetUserId(User);
                var now = DateTime.UtcNow;

                await _unitOfWork.TaskAssignments.AddAsync(new TaskAssignment
                {
                    TaskItemId = taskId,
                    UserId = userId,
                    AssignedById = currentUserId,
                    AssignedAt = now
                });

                if (userId != currentUserId)
                {
                    var actor = await _userManager.GetUserAsync(User);
                    var actorName = actor?.FullName ?? "A teammate";

                    await _unitOfWork.Notifications.AddAsync(new Notification
                    {
                        RecipientUserId = userId,
                        ActorUserId = currentUserId,
                        TaskItemId = task.Id,
                        ProjectId = task.ProjectId,
                        Type = "Assignment",
                        Title = "Task Assigned",
                        Message = $"{actorName} assigned you to {task.Title}",
                        IsRead = false,
                        CreatedAt = now
                    });
                }

                await _unitOfWork.SaveAsync();
                TempData["Success"] = "Assignee added.";
            }

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RemoveAssignee(int taskId, string userId)
        {
            var assignment = await _unitOfWork.TaskAssignments.GetAsync(
                a => a.TaskItemId == taskId && a.UserId == userId,
                includeProperties: "TaskItem.Project",
                tracked: true);

            if (assignment == null) return NotFound();
            if (!await CanManageAssigneesAsync(assignment.TaskItem.Project.WorkspaceId)) return Forbid();

            _unitOfWork.TaskAssignments.Remove(assignment);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Assignee removed.";
            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddTag(int taskId, string tagName)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == taskId && !t.IsArchived,
                includeProperties: "Project");

            if (task == null) return NotFound();
            if (!await CanManageTagsAsync(task.Project.WorkspaceId)) return Forbid();

            var cleanName = tagName?.Trim();
            if (string.IsNullOrWhiteSpace(cleanName))
            {
                return RedirectToAction(nameof(Details), new { id = taskId });
            }

            var existingLabels = await _unitOfWork.Labels.GetAllAsync(
                l => l.ProjectId == task.ProjectId,
                tracked: true);

            var label = existingLabels.FirstOrDefault(
                l => string.Equals(l.Name, cleanName, StringComparison.OrdinalIgnoreCase));

            if (label == null)
            {
                label = new Label
                {
                    ProjectId = task.ProjectId,
                    Name = cleanName,
                    ColorHex = "#525252"
                };
                await _unitOfWork.Labels.AddAsync(label);
                await _unitOfWork.SaveAsync();
            }

            var alreadyLinked = await _unitOfWork.TaskLabels.AnyAsync(
                tl => tl.TaskItemId == taskId && tl.LabelId == label.Id);

            if (!alreadyLinked)
            {
                await _unitOfWork.TaskLabels.AddAsync(new TaskLabel
                {
                    TaskItemId = taskId,
                    LabelId = label.Id
                });
                await _unitOfWork.SaveAsync();
            }

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RemoveTag(int taskId, int labelId)
        {
            var taskLabel = await _unitOfWork.TaskLabels.GetAsync(
                tl => tl.TaskItemId == taskId && tl.LabelId == labelId,
                includeProperties: "TaskItem.Project",
                tracked: true);

            if (taskLabel == null) return NotFound();
            if (!await CanManageTagsAsync(taskLabel.TaskItem.Project.WorkspaceId)) return Forbid();

            _unitOfWork.TaskLabels.Remove(taskLabel);
            await _unitOfWork.SaveAsync();

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AddComment(int taskId, string content)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == taskId && !t.IsArchived,
                includeProperties: "Project,Assignments");

            if (task == null) return NotFound();

            var userId = _userManager.GetUserId(User);
            var isMember = await _unitOfWork.WorkspaceMembers.AnyAsync(
                wm => wm.WorkspaceId == task.Project.WorkspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            if (!isMember) return Forbid();

            if (string.IsNullOrWhiteSpace(content))
            {
                TempData["Error"] = "Comment cannot be empty.";
                return RedirectToAction(nameof(Details), new { id = taskId });
            }

            var now = DateTime.UtcNow;
            var cleanContent = content.Trim();

            await _unitOfWork.TaskComments.AddAsync(new TaskComment
            {
                TaskItemId = taskId,
                AuthorId = userId,
                Content = cleanContent,
                CreatedAt = now
            });

            var actor = await _userManager.GetUserAsync(User);
            var actorName = actor?.FullName ?? "A teammate";

            var recipientIds = task.Assignments
                .Select(a => a.UserId)
                .Append(task.CreatedById)
                .Where(id => !string.IsNullOrWhiteSpace(id) && id != userId)
                .Distinct();

            foreach (var recipientId in recipientIds)
            {
                await _unitOfWork.Notifications.AddAsync(new Notification
                {
                    RecipientUserId = recipientId,
                    ActorUserId = userId,
                    TaskItemId = task.Id,
                    ProjectId = task.ProjectId,
                    Type = "Comment",
                    Title = "New Comment",
                    Message = $"{actorName} commented on {task.Title}\n\"{cleanContent}\"",
                    IsRead = false,
                    CreatedAt = now
                });
            }

            await _unitOfWork.SaveAsync();

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteComment(int commentId)
        {
            var comment = await _unitOfWork.TaskComments.GetAsync(
                c => c.Id == commentId,
                includeProperties: "TaskItem.Project",
                tracked: true);

            if (comment == null) return NotFound();

            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == comment.TaskItem.Project.WorkspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            if (membership == null) return Forbid();

            var canDelete = comment.AuthorId == userId ||
                            membership.Role == "Owner" ||
                            membership.Role == "Admin";

            if (!canDelete) return Forbid();

            var taskId = comment.TaskItemId;
            _unitOfWork.TaskComments.Remove(comment);
            await _unitOfWork.SaveAsync();

            return RedirectToAction(nameof(Details), new { id = taskId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == id,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();
            if (!await CanEditWorkspaceAsync(task.Project.WorkspaceId)) return Forbid();

            var projectId = task.ProjectId;
            task.IsArchived = true;
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Task '{task.Title}' deleted.";
            return RedirectToAction("Index", "Board", new { projectId });
        }

        private async Task<bool> CanEditWorkspaceAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            return membership != null && membership.Role != "Viewer";
        }

        private async Task<bool> CanManageAssigneesAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            return membership != null && (membership.Role == "Owner" || membership.Role == "Admin");
        }

        private async Task<bool> CanManageTagsAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            return membership != null && (membership.Role == "Owner" || membership.Role == "Admin");
        }

        private async Task<bool> IsProjectOwnerAsync(Project project)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == project.WorkspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            return membership != null && (membership.Role == "Owner" || project.CreatedById == userId);
        }

        private async Task<bool> CanEditDescriptionAsync(Project project)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == project.WorkspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");

            return membership != null &&
                   (membership.Role == "Owner" || membership.Role == "Admin" || project.CreatedById == userId);
        }

        private static string GetInitials(string fullName)
        {
            if (string.IsNullOrWhiteSpace(fullName)) return "TF";

            var parts = fullName.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
            return parts.Length == 1
                ? parts[0][..Math.Min(2, parts[0].Length)].ToUpperInvariant()
                : $"{parts[0][0]}{parts[^1][0]}".ToUpperInvariant();
        }

        private static string GetAvatarVariant(string userId)
        {
            if (string.IsNullOrEmpty(userId)) return "black";

            string[] variants = { "black", "blue", "gray", "slate" };
            var hash = Math.Abs(userId.GetHashCode());
            return variants[hash % variants.Length];
        }

        private static string FormatRelativeTime(DateTime utcDate, DateTime now)
        {
            var span = now - utcDate;
            if (span.TotalMinutes < 1) return "just now";
            if (span.TotalMinutes < 60) return $"{(int)span.TotalMinutes} mins ago";
            if (span.TotalHours < 24) return $"{(int)span.TotalHours} hours ago";
            if (span.TotalDays < 2) return "Yesterday";
            if (span.TotalDays < 30) return $"{(int)span.TotalDays} days ago";
            return utcDate.ToString("MMM dd, yyyy");
        }
    }
}