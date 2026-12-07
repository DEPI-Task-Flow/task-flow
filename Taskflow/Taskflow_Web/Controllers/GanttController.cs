using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Boards;
using Taskflow_Model.ViewModels.Gantt;

namespace Taskflow_Web.Controllers
{
    public class GanttController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        private static readonly string[] ValidPriorities = { "Critical", "High", "Medium", "Low" };
        private static readonly JsonSerializerOptions CamelJsonOptions = new()
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        public GanttController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> Index(int projectId, string assignee = "All")
        {
            var currentUserId = _userManager.GetUserId(User);

            var project = await _unitOfWork.Projects.GetAsync(
                filter: p => p.Id == projectId,
                includeProperties: "Workspace,Boards.Columns");

            if (project == null) return NotFound();

            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == project.WorkspaceId &&
                      wm.UserId == currentUserId &&
                      wm.InvitationStatus == "Active");

            if (membership == null) return Forbid();

            var board = project.Boards.OrderBy(b => b.Id).FirstOrDefault();
            var columns = board?.Columns.OrderBy(c => c.PositionOrder).ToList() ?? new List<BoardColumn>();

            var workspaceMembers = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.WorkspaceId == project.WorkspaceId && wm.InvitationStatus == "Active",
                includeProperties: "User"
            ))
            .Where(wm => wm.User != null)
            .Select(wm => wm.User)
            .OrderBy(u => u.FullName)
            .ToList();

            var allTasks = (await _unitOfWork.TaskItems.GetAllAsync(
                filter: t => t.ProjectId == project.Id && !t.IsArchived,
                includeProperties: "BoardColumn,Assignments.User,Subtasks,TaskLabels.Label"
            )).ToList();

            var activeAssignee = string.IsNullOrWhiteSpace(assignee) ? "All" : assignee;
            IEnumerable<TaskItem> filtered = allTasks;

            if (!string.Equals(activeAssignee, "All", StringComparison.OrdinalIgnoreCase))
            {
                filtered = filtered.Where(t => t.Assignments.Any(a => a.UserId == activeAssignee));
            }

            var today = DateTime.UtcNow.Date;

            var grouped = filtered
                .GroupBy(t =>
                {
                    var firstLabel = t.TaskLabels
                        .Where(tl => tl.Label != null && !string.IsNullOrWhiteSpace(tl.Label.Name))
                        .OrderBy(tl => tl.LabelId)
                        .Select(tl => tl.Label.Name.Trim())
                        .FirstOrDefault();

                    return string.IsNullOrWhiteSpace(firstLabel) ? "General Deliverables" : firstLabel;
                })
                .OrderBy(g => g.Key == "General Deliverables" ? 1 : 0)
                .ThenBy(g => g.Min(t => t.StartDate ?? t.DueDate ?? t.CreatedAt))
                .ToList();

            var phases = new List<GanttPhaseJsonVM>();
            var allStartDates = new List<DateTime>();
            var phaseIndex = 1;

            foreach (var group in grouped)
            {
                var phaseId = $"phase-{phaseIndex}";
                var phaseTasks = new List<GanttTaskJsonVM>();

                foreach (var t in group.OrderBy(x => x.StartDate ?? x.DueDate ?? x.CreatedAt).ThenBy(x => x.Id))
                {
                    var isUnscheduled = !t.StartDate.HasValue && !t.DueDate.HasValue;
                    DateTime startDate;
                    DateTime endDate;

                    if (t.StartDate.HasValue && t.DueDate.HasValue)
                    {
                        startDate = t.StartDate.Value.Date;
                        endDate = t.DueDate.Value.Date < startDate ? startDate.AddDays(1) : t.DueDate.Value.Date;
                    }
                    else if (t.StartDate.HasValue)
                    {
                        startDate = t.StartDate.Value.Date;
                        endDate = startDate.AddDays(3);
                    }
                    else if (t.DueDate.HasValue)
                    {
                        endDate = t.DueDate.Value.Date;
                        startDate = endDate.AddDays(-3);
                    }
                    else
                    {
                        startDate = t.CreatedAt.Date;
                        endDate = startDate.AddDays(3);
                    }

                    allStartDates.Add(startDate);

                    var statusName = t.BoardColumn?.Name ?? t.Status ?? "To Do";
                    var isDone = string.Equals(statusName, "Done", StringComparison.OrdinalIgnoreCase);
                    var isInProgress = string.Equals(statusName, "In Progress", StringComparison.OrdinalIgnoreCase) ||
                                       string.Equals(statusName, "In Review", StringComparison.OrdinalIgnoreCase);

                    var totalSub = t.Subtasks.Count;
                    var doneSub = t.Subtasks.Count(s => s.IsCompleted);
                    var progress = isDone
                        ? 100
                        : totalSub > 0
                            ? (int)Math.Round(doneSub * 100.0 / totalSub)
                            : isInProgress
                                ? (string.Equals(statusName, "In Review", StringComparison.OrdinalIgnoreCase) ? 85 : 50)
                                : 0;

                    var visualState = isDone ? "done" : (isInProgress || progress > 0) ? "progress" : "planned";
                    var primaryAssignee = t.Assignments
                        .Where(a => a.User != null)
                        .OrderBy(a => a.AssignedAt)
                        .Select(a => a.User)
                        .FirstOrDefault();

                    phaseTasks.Add(new GanttTaskJsonVM
                    {
                        Id = t.Id,
                        TaskKey = $"{project.KeyPrefix}-{t.Id}",
                        PhaseId = phaseId,
                        Title = t.Title,
                        Status = statusName,
                        Priority = string.IsNullOrWhiteSpace(t.Priority) ? "Medium" : t.Priority,
                        VisualState = visualState,
                        Progress = progress,
                        IsCritical = string.Equals(t.Priority, "Critical", StringComparison.OrdinalIgnoreCase),
                        StartDate = startDate.ToString("yyyy-MM-dd"),
                        EndDate = endDate.ToString("yyyy-MM-dd"),
                        IsUnscheduled = isUnscheduled,
                        AssigneeId = primaryAssignee?.Id ?? "",
                        AssigneeInitials = primaryAssignee != null ? GetInitials(primaryAssignee.FullName) : "--",
                        AssigneeName = primaryAssignee?.FullName ?? "Unassigned",
                        DetailsUrl = Url.Action("Details", "Task", new { id = t.Id })
                    });
                }

                var lastTask = phaseTasks.OrderByDescending(x => x.EndDate).FirstOrDefault();
                GanttMilestoneJsonVM milestone = null;

                if (lastTask != null)
                {
                    milestone = new GanttMilestoneJsonVM
                    {
                        Id = $"ms-{phaseIndex}",
                        PhaseId = phaseId,
                        Title = $"{group.Key} Gate Approval",
                        ShortLabel = $"{group.Key} Gate",
                        Date = lastTask.EndDate,
                        IsCompleted = phaseTasks.All(x => x.VisualState == "done"),
                        IsCritical = phaseTasks.Any(x => x.IsCritical),
                        DependsOnTaskId = lastTask.Id
                    };
                }

                phases.Add(new GanttPhaseJsonVM
                {
                    Id = phaseId,
                    Title = $"Phase {phaseIndex}: {group.Key}",
                    Tasks = phaseTasks,
                    Milestone = milestone
                });

                phaseIndex++;
            }

            var anchorDate = allStartDates.Any()
                ? (allStartDates.Min() <= today && allStartDates.Max() >= today.AddDays(-14)
                    ? today.AddDays(-10)
                    : allStartDates.Min().AddDays(-2))
                : today.AddDays(-10);

            var canDragDrop = membership.Role == "Owner" ||
                              membership.Role == "Admin" ||
                              project.CreatedById == currentUserId;

            var vm = new GanttChartVM
            {
                Workspace = project.Workspace,
                Project = project,
                Columns = columns,
                WorkspaceMembers = workspaceMembers,
                CurrentUserRole = membership.Role,
                CanDragDrop = canDragDrop,
                AssigneeFilter = activeAssignee,
                TodayIso = today.ToString("yyyy-MM-dd"),
                DefaultWindowStartIso = anchorDate.ToString("yyyy-MM-dd"),
                PhasesJson = JsonSerializer.Serialize(phases, CamelJsonOptions)
            };

            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> CreateTask(CreateTaskVM model)
        {
            var project = await _unitOfWork.Projects.GetAsync(p => p.Id == model.ProjectId);
            if (project == null) return NotFound();

            var membership = await GetActiveMembershipAsync(project.WorkspaceId);
            if (membership == null || membership.Role == "Viewer") return Forbid();

            if (!ModelState.IsValid)
            {
                TempData["Error"] = "Task title and status column are required.";
                return RedirectToAction(nameof(Index), new { projectId = model.ProjectId });
            }

            var column = await _unitOfWork.BoardColumns.GetAsync(
                c => c.Id == model.BoardColumnId,
                includeProperties: "Board");

            if (column == null || column.Board.ProjectId != project.Id)
            {
                TempData["Error"] = "Selected status column was not found.";
                return RedirectToAction(nameof(Index), new { projectId = model.ProjectId });
            }

            var currentUserId = _userManager.GetUserId(User);
            var isAdminOrOwner = membership.Role == "Owner" || membership.Role == "Admin";
            var now = DateTime.UtcNow;

            var start = model.StartDate?.Date ?? now.Date;
            var due = model.DueDate?.Date ?? start.AddDays(3);
            if (due < start) due = start.AddDays(1);

            var currentCount = await _unitOfWork.TaskItems.CountAsync(
                t => t.BoardColumnId == column.Id && !t.IsArchived);

            var task = new TaskItem
            {
                ProjectId = project.Id,
                BoardColumnId = column.Id,
                Title = model.Title.Trim(),
                Description = model.Description?.Trim(),
                Priority = ValidPriorities.Contains(model.Priority) ? model.Priority : "Medium",
                Status = column.Name,
                StartDate = start,
                DueDate = due,
                PositionOrder = currentCount + 1,
                IsArchived = false,
                CreatedById = currentUserId,
                CreatedAt = now
            };

            if (isAdminOrOwner && !string.IsNullOrWhiteSpace(model.AssigneeUserId))
            {
                var isWorkspaceMember = await _unitOfWork.WorkspaceMembers.AnyAsync(
                    wm => wm.WorkspaceId == project.WorkspaceId &&
                          wm.UserId == model.AssigneeUserId &&
                          wm.InvitationStatus == "Active");

                if (isWorkspaceMember)
                {
                    task.Assignments.Add(new TaskAssignment
                    {
                        UserId = model.AssigneeUserId,
                        AssignedById = currentUserId,
                        AssignedAt = now
                    });

                    if (model.AssigneeUserId != currentUserId)
                    {
                        var actor = await _userManager.GetUserAsync(User);
                        var actorName = actor?.FullName ?? "A teammate";

                        await _unitOfWork.Notifications.AddAsync(new Notification
                        {
                            RecipientUserId = model.AssigneeUserId,
                            ActorUserId = currentUserId,
                            TaskItem = task,
                            ProjectId = project.Id,
                            Type = "Assignment",
                            Title = "Task Assigned",
                            Message = $"{actorName} assigned you to {task.Title}",
                            IsRead = false,
                            CreatedAt = now
                        });
                    }
                }
            }

            if (isAdminOrOwner && !string.IsNullOrWhiteSpace(model.Tags))
            {
                var tagNames = model.Tags
                    .Split(',', StringSplitOptions.RemoveEmptyEntries)
                    .Select(t => t.Trim())
                    .Where(t => !string.IsNullOrWhiteSpace(t))
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .Take(5)
                    .ToList();

                var existingLabels = (await _unitOfWork.Labels.GetAllAsync(
                    l => l.ProjectId == project.Id,
                    tracked: true)).ToList();

                foreach (var tagName in tagNames)
                {
                    var label = existingLabels.FirstOrDefault(
                        l => string.Equals(l.Name, tagName, StringComparison.OrdinalIgnoreCase));

                    if (label == null)
                    {
                        label = new Label
                        {
                            ProjectId = project.Id,
                            Name = tagName,
                            ColorHex = "#525252"
                        };
                        await _unitOfWork.Labels.AddAsync(label);
                        existingLabels.Add(label);
                    }

                    task.TaskLabels.Add(new TaskLabel { Label = label });
                }
            }

            await _unitOfWork.TaskItems.AddAsync(task);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Task '{task.Title}' scheduled on the timeline.";
            return RedirectToAction(nameof(Index), new { projectId = project.Id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RescheduleTask([FromBody] RescheduleTaskRequest request)
        {
            if (request == null || request.TaskId <= 0)
            {
                return BadRequest(new { success = false, message = "Invalid reschedule payload." });
            }

            var task = await _unitOfWork.TaskItems.GetAsync(
                t => t.Id == request.TaskId && !t.IsArchived,
                includeProperties: "Project",
                tracked: true);

            if (task == null) return NotFound();

            var currentUserId = _userManager.GetUserId(User);
            var membership = await GetActiveMembershipAsync(task.Project.WorkspaceId);
            if (membership == null) return Forbid();

            var canDragDrop = membership.Role == "Owner" ||
                              membership.Role == "Admin" ||
                              task.Project.CreatedById == currentUserId;

            if (!canDragDrop) return Forbid();

            var newStart = request.StartDate.Date;
            var newDue = request.DueDate.Date < newStart ? newStart : request.DueDate.Date;

            task.StartDate = newStart;
            task.DueDate = newDue;

            await _unitOfWork.SaveAsync();

            return Ok(new
            {
                success = true,
                startDate = newStart.ToString("yyyy-MM-dd"),
                endDate = newDue.ToString("yyyy-MM-dd")
            });
        }

        private async Task<WorkspaceMember> GetActiveMembershipAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            return await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");
        }

        private static string GetInitials(string fullName)
        {
            if (string.IsNullOrWhiteSpace(fullName)) return "TF";

            var parts = fullName.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
            return parts.Length == 1
                ? parts[0][..Math.Min(2, parts[0].Length)].ToUpperInvariant()
                : $"{parts[0][0]}{parts[^1][0]}".ToUpperInvariant();
        }
    }
}