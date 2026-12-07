using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Boards;

namespace Taskflow_Web.Controllers
{
    public class BoardController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        private static readonly string[] ValidPriorities = { "Critical", "High", "Medium", "Low" };

        public BoardController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> Index(
            int projectId,
            string search = null,
            string priority = "All",
            string assignee = "All",
            bool onlyMine = false,
            string sort = null)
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
            if (board == null)
            {
                board = await CreateDefaultBoardAsync(project.Id);
            }

            var columns = board.Columns.OrderBy(c => c.PositionOrder).ToList();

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
                includeProperties: "Assignments.User,Subtasks,TaskLabels.Label,Comments,Attachments"
            )).ToList();

            var activePriority = string.IsNullOrWhiteSpace(priority) ? "All" : priority;
            var activeAssignee = onlyMine ? currentUserId : (string.IsNullOrWhiteSpace(assignee) ? "All" : assignee);

            IEnumerable<TaskItem> filtered = allTasks;

            if (!string.Equals(activePriority, "All", StringComparison.OrdinalIgnoreCase))
            {
                filtered = filtered.Where(t =>
                    string.Equals(t.Priority, activePriority, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.Equals(activeAssignee, "All", StringComparison.OrdinalIgnoreCase))
            {
                filtered = filtered.Where(t =>
                    t.Assignments.Any(a => a.UserId == activeAssignee));
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                filtered = filtered.Where(t =>
                    t.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    $"{project.KeyPrefix}-{t.Id}".Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    t.TaskLabels.Any(tl => tl.Label != null && tl.Label.Name.Contains(term, StringComparison.OrdinalIgnoreCase)) ||
                    t.Assignments.Any(a => a.User != null && a.User.FullName.Contains(term, StringComparison.OrdinalIgnoreCase)));
            }

            var filteredList = filtered.ToList();
            var today = DateTime.UtcNow.Date;

            var columnVms = columns.Select(col =>
            {
                var colTasks = filteredList.Where(t => t.BoardColumnId == col.Id);

                colTasks = sort switch
                {
                    "priority" => colTasks.OrderBy(t => PriorityRank(t.Priority)).ThenBy(t => t.PositionOrder),
                    "id" => colTasks.OrderBy(t => t.Id),
                    _ => colTasks.OrderBy(t => t.PositionOrder).ThenByDescending(t => t.Id)
                };

                var isDoneColumn = string.Equals(col.Name, "Done", StringComparison.OrdinalIgnoreCase);

                var cardVms = colTasks.Select(t =>
                {
                    var assignees = t.Assignments
                        .Where(a => a.User != null)
                        .Select(a => a.User)
                        .ToList();

                    var primaryAssignee = assignees.FirstOrDefault();
                    var isDone = isDoneColumn || string.Equals(t.Status, "Done", StringComparison.OrdinalIgnoreCase);
                    var isOverdue = !isDone && t.DueDate.HasValue && t.DueDate.Value.Date < today;

                    var dueLabel = t.DueDate.HasValue
                        ? (isDone
                            ? t.DueDate.Value.ToString("MMM dd")
                            : t.DueDate.Value.Date == today
                                ? "Today"
                                : t.DueDate.Value.Date == today.AddDays(-1)
                                    ? "Yesterday"
                                    : t.DueDate.Value.ToString("MMM dd"))
                        : (isDone ? "Completed" : null);

                    return new KanbanTaskCardVM
                    {
                        Id = t.Id,
                        TaskKey = $"{project.KeyPrefix}-{t.Id}",
                        BoardColumnId = col.Id,
                        Title = t.Title,
                        Priority = string.IsNullOrWhiteSpace(t.Priority) ? "Medium" : t.Priority,
                        PositionOrder = t.PositionOrder,
                        Tags = t.TaskLabels
                            .Where(tl => tl.Label != null)
                            .Select(tl => tl.Label.Name)
                            .ToList(),
                        SubtasksDone = t.Subtasks.Count(s => s.IsCompleted),
                        SubtasksTotal = t.Subtasks.Count,
                        DueLabel = dueLabel,
                        IsOverdue = isOverdue,
                        IsDone = isDone,
                        CommentsCount = t.Comments.Count,
                        AttachmentsCount = t.Attachments.Count,
                        AssigneeInitials = primaryAssignee != null ? GetInitials(primaryAssignee.FullName) : null,
                        AssigneeName = primaryAssignee?.FullName,
                        ExtraAssigneesCount = Math.Max(0, assignees.Count - 1),
                        Status = col.Name,
                        AvatarVariant = GetAvatarVariant(primaryAssignee?.Id),
                    };
                }).ToList();

                return new KanbanColumnVM
                {
                    Id = col.Id,
                    Name = col.Name,
                    PositionOrder = col.PositionOrder,
                    ColorHex = col.ColorHex,
                    Tasks = cardVms
                };
            }).ToList();

            var vm = new KanbanBoardVM
            {
                Workspace = project.Workspace,
                Project = project,
                Board = board,
                Columns = columnVms,
                WorkspaceMembers = workspaceMembers,
                CurrentUserRole = membership.Role,
                SearchQuery = search,
                PriorityFilter = activePriority,
                AssigneeFilter = onlyMine ? "All" : (string.IsNullOrWhiteSpace(assignee) ? "All" : assignee),
                OnlyMyTasks = onlyMine,
                SortBy = sort,
                VisibleTasksCount = filteredList.Count,
                TotalTasksCount = allTasks.Count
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
                TempData["Error"] = "Task title and column are required.";
                return RedirectToAction(nameof(Index), new { projectId = model.ProjectId });
            }

            var column = await _unitOfWork.BoardColumns.GetAsync(
                c => c.Id == model.BoardColumnId,
                includeProperties: "Board");

            if (column == null || column.Board.ProjectId != project.Id)
            {
                TempData["Error"] = "Selected board column was not found.";
                return RedirectToAction(nameof(Index), new { projectId = model.ProjectId });
            }

            var currentUserId = _userManager.GetUserId(User);
            var isAdminOrOwner = membership.Role == "Owner" || membership.Role == "Admin";
            var now = DateTime.UtcNow;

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
                StartDate = model.StartDate,
                DueDate = model.DueDate,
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

            TempData["Success"] = $"Task '{task.Title}' added to {column.Name}.";
            return RedirectToAction(nameof(Index), new { projectId = project.Id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> MoveTask([FromBody] MoveTaskRequest request)
        {
            if (request == null || request.TaskId <= 0 || request.TargetColumnId <= 0)
            {
                return BadRequest(new { success = false, message = "Invalid move payload." });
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

            var targetColumn = await _unitOfWork.BoardColumns.GetAsync(
                c => c.Id == request.TargetColumnId,
                includeProperties: "Board");

            if (targetColumn == null || targetColumn.Board.ProjectId != task.ProjectId)
            {
                return BadRequest(new { success = false, message = "Invalid target column." });
            }

            task.BoardColumnId = targetColumn.Id;
            task.Status = targetColumn.Name;

            if (request.OrderedTaskIds != null && request.OrderedTaskIds.Count > 0)
            {
                var targetTasks = (await _unitOfWork.TaskItems.GetAllAsync(
                    t => t.ProjectId == task.ProjectId && request.OrderedTaskIds.Contains(t.Id),
                    tracked: true)).ToList();

                for (var i = 0; i < request.OrderedTaskIds.Count; i++)
                {
                    var item = targetTasks.FirstOrDefault(t => t.Id == request.OrderedTaskIds[i]);
                    if (item != null)
                    {
                        item.PositionOrder = i + 1;
                    }
                }
            }

            await _unitOfWork.SaveAsync();

            return Ok(new
            {
                success = true,
                status = targetColumn.Name,
                isDone = string.Equals(targetColumn.Name, "Done", StringComparison.OrdinalIgnoreCase)
            });
        }

        private async Task<Board> CreateDefaultBoardAsync(int projectId)
        {
            var board = new Board
            {
                ProjectId = projectId,
                Name = "Main Board",
                Description = "Default Kanban board",
                CreatedAt = DateTime.UtcNow,
                Columns = new List<BoardColumn>
                {
                    new BoardColumn { Name = "To Do", PositionOrder = 1, ColorHex = "#737373" },
                    new BoardColumn { Name = "In Progress", PositionOrder = 2, ColorHex = "#0067B8" },
                    new BoardColumn { Name = "In Review", PositionOrder = 3, ColorHex = "#D97706" },
                    new BoardColumn { Name = "Done", PositionOrder = 4, ColorHex = "#15803D" }
                }
            };

            await _unitOfWork.Boards.AddAsync(board);
            await _unitOfWork.SaveAsync();
            return board;
        }

        private async Task<WorkspaceMember> GetActiveMembershipAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            return await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId &&
                      wm.UserId == userId &&
                      wm.InvitationStatus == "Active");
        }

        private static int PriorityRank(string priority) => priority switch
        {
            "Critical" => 0,
            "High" => 1,
            "Medium" => 2,
            "Low" => 3,
            _ => 4
        };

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
    }
}