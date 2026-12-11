using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Workspaces;

namespace Taskflow_Web.Controllers
{
    public class WorkspaceController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public WorkspaceController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> Index(
            int? workspaceId,
            string search = null,
            string status = "All",
            string sort = "updated",
            int page = 1)
        {
            const int pageSize = 8;
            var userId = _userManager.GetUserId(User);

            var memberships = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.UserId == userId && wm.InvitationStatus == "Active",
                includeProperties: "Workspace"
            ))
            .OrderByDescending(m => m.Workspace.CreatedAt)
            .ToList();

            var workspaces = memberships
                .Select(m => m.Workspace)
                .ToList();

            var activeMembership = workspaceId.HasValue
                ? memberships.FirstOrDefault(m => m.WorkspaceId == workspaceId.Value) ?? memberships.FirstOrDefault()
                : memberships.FirstOrDefault();

            var activeWorkspace = activeMembership?.Workspace;

            var vm = new WorkspaceDirectoryVM
            {
                Workspaces = workspaces,
                ActiveWorkspace = activeWorkspace,
                CurrentUserRole = activeMembership?.Role,
                CanDeleteWorkspace = activeWorkspace != null && activeWorkspace.OwnerId == userId,
                SearchQuery = search,
                StatusFilter = string.IsNullOrWhiteSpace(status) ? "All" : status,
                SortBy = string.IsNullOrWhiteSpace(sort) ? "updated" : sort,
                PageSize = pageSize
            };

            if (activeWorkspace == null)
            {
                return View(vm);
            }

            var workspaceProjects = (await _unitOfWork.Projects.GetAllAsync(
                filter: p => p.WorkspaceId == activeWorkspace.Id,
                includeProperties: "Tasks.Assignments.User,CreatedBy"
            )).ToList();

            // KPI counts across the active workspace
            vm.TotalProjectsCount = workspaceProjects.Count;
            vm.ActiveProjectsCount = workspaceProjects.Count(p => p.Status == "Active" && !p.IsArchived);
            vm.InReviewProjectsCount = workspaceProjects.Count(p => p.Status == "In Review" && !p.IsArchived);
            vm.CompletedProjectsCount = workspaceProjects.Count(p => p.Status == "Completed" || p.IsArchived);
            vm.TotalMembersCount = await _unitOfWork.WorkspaceMembers.CountAsync(wm => wm.WorkspaceId == activeWorkspace.Id && wm.InvitationStatus == "Active");

            // Map projects to cards
            var cards = workspaceProjects.Select(p =>
            {
                var totalTasks = p.Tasks.Count(t => !t.IsArchived);
                var doneTasks = p.Tasks.Count(t => !t.IsArchived && t.Status == "Done");
                var progress = totalTasks > 0
                    ? (int)Math.Round((double)doneTasks * 100 / totalTasks)
                    : (p.Status == "Completed" ? 100 : 0);

                var assignedUsers = p.Tasks
                    .SelectMany(t => t.Assignments)
                    .Where(a => a.User != null)
                    .Select(a => a.User)
                    .GroupBy(u => u.Id)
                    .Select(g => g.First())
                    .ToList();

                if (assignedUsers.Count == 0 && p.CreatedBy != null)
                {
                    assignedUsers.Add(p.CreatedBy);
                }

                var dueLabel = p.IsArchived
                    ? $"Archived {(p.EndDate ?? p.CreatedAt):MMM dd}"
                    : p.EndDate.HasValue
                        ? $"Due {p.EndDate.Value:MMM dd}"
                        : "No due date";

                return new ProjectCardVM
                {
                    Id = p.Id,
                    WorkspaceId = p.WorkspaceId,
                    KeyPrefix = p.KeyPrefix,
                    Name = p.Name,
                    Description = string.IsNullOrWhiteSpace(p.Description)
                        ? "No project description provided yet."
                        : p.Description,
                    Status = p.Status,
                    IsArchived = p.IsArchived,
                    StartDate = p.StartDate,
                    EndDate = p.EndDate,
                    CompletedTasksCount = doneTasks,
                    TotalTasksCount = totalTasks,
                    ProgressPercent = progress,
                    MemberInitials = assignedUsers.Take(3).Select(u => GetInitials(u.FullName)).ToList(),
                    ExtraMembersCount = Math.Max(0, assignedUsers.Count - 3),
                    DueLabel = dueLabel
                };
            });

            // Filter by search & status
            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                cards = cards.Where(c =>
                    c.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    c.KeyPrefix.Contains(term, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.Equals(vm.StatusFilter, "All", StringComparison.OrdinalIgnoreCase))
            {
                cards = cards.Where(c =>
                    string.Equals(c.Status, vm.StatusFilter, StringComparison.OrdinalIgnoreCase));
            }

            // Sort
            cards = vm.SortBy switch
            {
                "name" => cards.OrderBy(c => c.Name),
                "progress" => cards.OrderByDescending(c => c.ProgressPercent).ThenBy(c => c.Name),
                _ => cards.OrderByDescending(c => c.Id)
            };

            var filteredList = cards.ToList();
            vm.TotalFilteredCount = filteredList.Count;

            var totalPages = Math.Max(1, (int)Math.Ceiling((double)filteredList.Count / pageSize));
            vm.CurrentPage = Math.Clamp(page, 1, totalPages);

            vm.Projects = filteredList
                .Skip((vm.CurrentPage - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(CreateWorkspaceVM model)
        {
            if (!ModelState.IsValid)
            {
                TempData["Error"] = "Please enter a valid workspace name.";
                return RedirectToAction(nameof(Index));
            }

            var userId = _userManager.GetUserId(User);
            var now = DateTime.UtcNow;

            var workspace = new Workspace
            {
                Name = model.Name.Trim(),
                Description = model.Description?.Trim(),
                OwnerId = userId,
                SubscriptionPlan = "Free",
                BillingStatus = "Active",
                CreatedAt = now
            };

            workspace.Members.Add(new WorkspaceMember
            {
                UserId = userId,
                Role = "Owner",
                InvitationStatus = "Active",
                JoinedAt = now
            });

            await _unitOfWork.Workspaces.AddAsync(workspace);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Workspace '{workspace.Name}' created.";
            return RedirectToAction(nameof(Index), new { workspaceId = workspace.Id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(EditWorkspaceVM model)
        {
            if (!ModelState.IsValid)
            {
                TempData["Error"] = "Please provide a valid workspace name.";
                return RedirectToAction(nameof(Index), new { workspaceId = model.Id });
            }

            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == model.Id && wm.UserId == userId && wm.InvitationStatus == "Active");

            if (membership == null) return NotFound();
            if (membership.Role != "Owner" && membership.Role != "Admin") return Forbid();

            var workspace = await _unitOfWork.Workspaces.GetAsync(w => w.Id == model.Id, tracked: true);
            if (workspace == null) return NotFound();

            workspace.Name = model.Name.Trim();
            workspace.Description = model.Description?.Trim();
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Workspace updated.";
            return RedirectToAction(nameof(Index), new { workspaceId = workspace.Id });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = _userManager.GetUserId(User);
            var workspace = await _unitOfWork.Workspaces.GetAsync(w => w.Id == id, tracked: true);

            if (workspace == null) return NotFound();
            if (workspace.OwnerId != userId) return Forbid();

            var workspaceName = workspace.Name;

            await _unitOfWork.ExecuteInTransactionAsync(async () =>
            {
                var projects = (await _unitOfWork.Projects.GetAllAsync(
                    filter: p => p.WorkspaceId == id)).ToList();

                var projectIds = projects.Select(p => p.Id).ToHashSet();

                var tasks = projectIds.Count > 0
                    ? (await _unitOfWork.TaskItems.GetAllAsync(
                        filter: t => projectIds.Contains(t.ProjectId),
                        tracked: true)).ToList()
                    : new List<TaskItem>();

                var taskIds = tasks.Select(t => t.Id).ToHashSet();

                var activityLogs = (await _unitOfWork.ActivityLogs.GetAllAsync(
                    filter: al => al.WorkspaceId == id
                                  || (al.ProjectId.HasValue && projectIds.Contains(al.ProjectId.Value))
                                  || (al.TaskItemId.HasValue && taskIds.Contains(al.TaskItemId.Value)),
                    tracked: true)).ToList();

                if (activityLogs.Count > 0)
                {
                    _unitOfWork.ActivityLogs.RemoveRange(activityLogs);
                }

                if (projectIds.Count > 0)
                {
                    var notifications = (await _unitOfWork.Notifications.GetAllAsync(
                        filter: n => (n.ProjectId.HasValue && projectIds.Contains(n.ProjectId.Value))
                                     || (n.TaskItemId.HasValue && taskIds.Contains(n.TaskItemId.Value)),
                        tracked: true)).ToList();

                    if (notifications.Count > 0)
                    {
                        _unitOfWork.Notifications.RemoveRange(notifications);
                    }

                    var labels = (await _unitOfWork.Labels.GetAllAsync(
                        filter: l => projectIds.Contains(l.ProjectId))).ToList();
                    var labelIds = labels.Select(l => l.Id).ToHashSet();

                    if (taskIds.Count > 0 || labelIds.Count > 0)
                    {
                        var taskLabels = (await _unitOfWork.TaskLabels.GetAllAsync(
                            filter: tl => taskIds.Contains(tl.TaskItemId) || labelIds.Contains(tl.LabelId),
                            tracked: true)).ToList();

                        if (taskLabels.Count > 0)
                        {
                            _unitOfWork.TaskLabels.RemoveRange(taskLabels);
                        }
                    }

                    if (taskIds.Count > 0)
                    {
                        var dependencies = (await _unitOfWork.TaskDependencies.GetAllAsync(
                            filter: td => taskIds.Contains(td.PredecessorTaskId) || taskIds.Contains(td.SuccessorTaskId),
                            tracked: true)).ToList();

                        if (dependencies.Count > 0)
                        {
                            _unitOfWork.TaskDependencies.RemoveRange(dependencies);
                        }

                        var comments = (await _unitOfWork.TaskComments.GetAllAsync(
                            filter: c => taskIds.Contains(c.TaskItemId),
                            tracked: true)).ToList();

                        if (comments.Count > 0)
                        {
                            if (comments.Any(c => c.ParentCommentId.HasValue))
                            {
                                foreach (var reply in comments.Where(c => c.ParentCommentId.HasValue))
                                {
                                    reply.ParentCommentId = null;
                                }
                                await _unitOfWork.SaveAsync();
                            }

                            _unitOfWork.TaskComments.RemoveRange(comments);
                        }

                        _unitOfWork.TaskItems.RemoveRange(tasks);
                    }

                    await _unitOfWork.SaveAsync();
                }
                else if (activityLogs.Count > 0)
                {
                    await _unitOfWork.SaveAsync();
                }

                _unitOfWork.Workspaces.Remove(workspace);
                await _unitOfWork.SaveAsync();
            });

            TempData["Success"] = $"Workspace '{workspaceName}' deleted.";
            return RedirectToAction(nameof(Index));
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