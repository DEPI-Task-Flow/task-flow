using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Projects;

namespace Taskflow_Web.Controllers
{
    public class ProjectController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        public ProjectController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(CreateProjectVM model)
        {
            if (!await CanManageWorkspaceAsync(model.WorkspaceId))
            {
                return Forbid();
            }

            var normalizedKey = model.KeyPrefix?.Trim().ToUpperInvariant();

            if (model.StartDate.HasValue && model.EndDate.HasValue && model.EndDate < model.StartDate)
            {
                ModelState.AddModelError(nameof(model.EndDate), "End date must be on or after the start date.");
            }

            if (!string.IsNullOrEmpty(normalizedKey) &&
                await _unitOfWork.Projects.AnyAsync(p => p.KeyPrefix == normalizedKey))
            {
                ModelState.AddModelError(nameof(model.KeyPrefix), $"Project key '{normalizedKey}' is already in use.");
            }

            if (!ModelState.IsValid)
            {
                TempData["Error"] = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .FirstOrDefault() ?? "Invalid project data.";
                return RedirectToAction("Index", "Workspace", new { workspaceId = model.WorkspaceId });
            }

            var userId = _userManager.GetUserId(User);
            var now = DateTime.UtcNow;

            var project = new Project
            {
                WorkspaceId = model.WorkspaceId,
                Name = model.Name.Trim(),
                KeyPrefix = normalizedKey,
                Description = model.Description?.Trim(),
                Status = string.IsNullOrWhiteSpace(model.Status) ? "Active" : model.Status.Trim(),
                TemplateType = string.IsNullOrWhiteSpace(model.TemplateType) ? "Kanban" : model.TemplateType.Trim(),
                StartDate = model.StartDate,
                EndDate = model.EndDate,
                IsArchived = false,
                CreatedById = userId,
                CreatedAt = now
            };

            project.Boards.Add(new Board
            {
                Name = "Main Board",
                Description = "Default Kanban board",
                CreatedAt = now,
                Columns = new List<BoardColumn>
                {
                    new BoardColumn { Name = "To Do", PositionOrder = 1, ColorHex = "#737373" },
                    new BoardColumn { Name = "In Progress", PositionOrder = 2, ColorHex = "#0067B8" },
                    new BoardColumn { Name = "In Review", PositionOrder = 3, ColorHex = "#D97706" },
                    new BoardColumn { Name = "Done", PositionOrder = 4, ColorHex = "#15803D" }
                }
            });

            await _unitOfWork.Projects.AddAsync(project);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Project '{project.Name}' created with default Kanban board.";
            return RedirectToAction("Index", "Workspace", new { workspaceId = project.WorkspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(EditProjectVM model)
        {
            var project = await _unitOfWork.Projects.GetAsync(p => p.Id == model.Id, tracked: true);
            if (project == null) return NotFound();

            if (!await CanManageWorkspaceAsync(project.WorkspaceId))
            {
                return Forbid();
            }

            var normalizedKey = model.KeyPrefix?.Trim().ToUpperInvariant();

            if (!string.IsNullOrEmpty(normalizedKey) &&
                await _unitOfWork.Projects.AnyAsync(p => p.KeyPrefix == normalizedKey && p.Id != model.Id))
            {
                ModelState.AddModelError(nameof(model.KeyPrefix), $"Project key '{normalizedKey}' is already in use.");
            }

            if (!ModelState.IsValid)
            {
                TempData["Error"] = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .FirstOrDefault() ?? "Unable to update project.";
                return RedirectToAction("Index", "Workspace", new { workspaceId = project.WorkspaceId });
            }

            project.Name = model.Name.Trim();
            project.KeyPrefix = normalizedKey;
            project.Description = model.Description?.Trim();
            project.Status = model.Status;
            project.EndDate = model.EndDate;

            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Project '{project.Name}' updated.";
            return RedirectToAction("Index", "Workspace", new { workspaceId = project.WorkspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ToggleArchive(int id)
        {
            var project = await _unitOfWork.Projects.GetAsync(p => p.Id == id, tracked: true);
            if (project == null) return NotFound();

            if (!await CanManageWorkspaceAsync(project.WorkspaceId))
            {
                return Forbid();
            }

            project.IsArchived = !project.IsArchived;
            if (project.IsArchived)
            {
                project.Status = "Completed";
            }

            await _unitOfWork.SaveAsync();

            TempData["Success"] = project.IsArchived
                ? $"Project '{project.Name}' archived."
                : $"Project '{project.Name}' restored.";
            return RedirectToAction("Index", "Workspace", new { workspaceId = project.WorkspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var project = await _unitOfWork.Projects.GetAsync(p => p.Id == id, tracked: true);
            if (project == null) return NotFound();

            if (!await CanManageWorkspaceAsync(project.WorkspaceId))
            {
                return Forbid();
            }

            if (await _unitOfWork.TaskItems.AnyAsync(t => t.ProjectId == id))
            {
                TempData["Error"] = "This project contains tasks. Archive it instead of deleting it.";
                return RedirectToAction("Index", "Workspace", new { workspaceId = project.WorkspaceId });
            }

            var workspaceId = project.WorkspaceId;
            _unitOfWork.Projects.Remove(project);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Project deleted.";
            return RedirectToAction("Index", "Workspace", new { workspaceId });
        }

        private async Task<bool> CanManageWorkspaceAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId && wm.UserId == userId && wm.InvitationStatus == "Active");

            return membership != null && (membership.Role == "Owner" || membership.Role == "Admin");
        }
    }
}