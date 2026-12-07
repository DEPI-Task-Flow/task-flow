using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Teams;

namespace Taskflow_Web.Controllers
{
    public class TeamController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        private static readonly string[] AssignableRoles = { "Admin", "Member", "Viewer" };

        public TeamController(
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
            string role = "All",
            string status = "All",
            string sort = "recent",
            int page = 1)
        {
            const int pageSize = 8;
            var currentUserId = _userManager.GetUserId(User);

            var userMemberships = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.UserId == currentUserId && wm.InvitationStatus == "Active",
                includeProperties: "Workspace"
            )).ToList();

            var activeMembership = workspaceId.HasValue
                ? userMemberships.FirstOrDefault(m => m.WorkspaceId == workspaceId.Value)
                : userMemberships.OrderByDescending(m => m.Workspace.CreatedAt).FirstOrDefault();

            if (activeMembership == null)
            {
                return RedirectToAction("Index", "Workspace");
            }

            var activeWorkspace = activeMembership.Workspace;

            var allMembers = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.WorkspaceId == activeWorkspace.Id,
                includeProperties: "User"
            )).ToList();

            var teams = (await _unitOfWork.Teams.GetAllAsync(
                filter: t => t.WorkspaceId == activeWorkspace.Id
            )).OrderBy(t => t.Name).ToList();

            var teamIds = teams.Select(t => t.Id).ToHashSet();
            var teamMemberships = teamIds.Count > 0
                ? (await _unitOfWork.TeamMembers.GetAllAsync(
                    filter: tm => teamIds.Contains(tm.TeamId),
                    includeProperties: "Team"
                )).ToList()
                : new List<TeamMember>();

            var teamByUserId = teamMemberships
                .GroupBy(tm => tm.UserId)
                .ToDictionary(g => g.Key, g => g.First().Team);

            var now = DateTime.UtcNow;
            var totalCount = allMembers.Count;
            var activeCount = allMembers.Count(m => m.InvitationStatus == "Active");
            var pendingCount = allMembers.Count(m => m.InvitationStatus == "Pending");

            var vm = new TeamPermissionsVM
            {
                ActiveWorkspace = activeWorkspace,
                Teams = teams,
                CurrentUserRole = activeMembership.Role,
                TotalMembersCount = totalCount,
                NewThisMonthCount = allMembers.Count(m => m.JoinedAt >= now.AddDays(-30)),
                ActiveUsersCount = activeCount,
                ActiveRatePercent = totalCount > 0 ? Math.Round(activeCount * 100.0 / totalCount, 1) : 0,
                PendingInvitesCount = pendingCount,
                PendingRatePercent = totalCount > 0 ? Math.Round(pendingCount * 100.0 / totalCount, 1) : 0,
                TeamsCount = teams.Count,
                OwnerSeatsCount = allMembers.Count(m => m.Role == "Owner"),
                AdminSeatsCount = allMembers.Count(m => m.Role == "Admin"),
                StandardSeatsCount = allMembers.Count(m => m.Role == "Member" || m.Role == "Viewer"),
                SearchQuery = search,
                RoleFilter = string.IsNullOrWhiteSpace(role) ? "All" : role,
                StatusFilter = string.IsNullOrWhiteSpace(status) ? "All" : status,
                SortBy = string.IsNullOrWhiteSpace(sort) ? "recent" : sort,
                PageSize = pageSize
            };

            var rows = allMembers.Select(m =>
            {
                teamByUserId.TryGetValue(m.UserId, out var userTeam);
                var fullName = m.User?.FullName ?? m.User?.Email ?? "Unknown User";
                var email = m.User?.Email ?? string.Empty;

                return new TeamMemberRowVM
                {
                    UserId = m.UserId,
                    FullName = fullName,
                    Email = email,
                    Initials = GetInitials(fullName),
                    IsCurrentUser = m.UserId == currentUserId,
                    Role = m.Role,
                    InvitationStatus = m.InvitationStatus,
                    TeamId = userTeam?.Id,
                    TeamName = userTeam?.Name ?? "Unassigned",
                    TeamDescription = m.InvitationStatus == "Pending"
                        ? "Invitation pending acceptance"
                        : userTeam?.Description,
                    JoinedAt = m.JoinedAt,
                    JoinedLabel = m.InvitationStatus == "Pending"
                        ? FormatRelativeDate(m.JoinedAt, now)
                        : m.JoinedAt.ToString("MMM dd, yyyy")
                };
            });

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                rows = rows.Where(r =>
                    r.FullName.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    r.Email.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    r.TeamName.Contains(term, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.Equals(vm.RoleFilter, "All", StringComparison.OrdinalIgnoreCase))
            {
                rows = rows.Where(r =>
                    string.Equals(r.Role, vm.RoleFilter, StringComparison.OrdinalIgnoreCase));
            }

            if (!string.Equals(vm.StatusFilter, "All", StringComparison.OrdinalIgnoreCase))
            {
                rows = rows.Where(r =>
                    string.Equals(r.InvitationStatus, vm.StatusFilter, StringComparison.OrdinalIgnoreCase));
            }

            rows = vm.SortBy switch
            {
                "name" => rows.OrderBy(r => r.FullName),
                "role" => rows.OrderBy(r => RoleOrder(r.Role)).ThenBy(r => r.FullName),
                "oldest" => rows.OrderBy(r => r.JoinedAt),
                _ => rows.OrderBy(r => r.Role == "Owner" ? 0 : 1).ThenByDescending(r => r.JoinedAt)
            };

            var filteredList = rows.ToList();
            vm.TotalFilteredCount = filteredList.Count;

            var totalPages = Math.Max(1, (int)Math.Ceiling((double)filteredList.Count / pageSize));
            vm.CurrentPage = Math.Clamp(page, 1, totalPages);

            vm.Members = filteredList
                .Skip((vm.CurrentPage - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return View(vm);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Invite(InviteMemberVM model)
        {
            if (!await CanManageWorkspaceAsync(model.WorkspaceId))
            {
                return Forbid();
            }

            if (!ModelState.IsValid || !AssignableRoles.Contains(model.Role))
            {
                TempData["Error"] = "Enter a valid email address and role.";
                return RedirectToAction(nameof(Index), new { workspaceId = model.WorkspaceId });
            }

            var targetUser = await _userManager.FindByEmailAsync(model.Email.Trim());
            if (targetUser == null)
            {
                TempData["Error"] = $"No TaskFlow account found for '{model.Email.Trim()}'. Ask them to register first.";
                return RedirectToAction(nameof(Index), new { workspaceId = model.WorkspaceId });
            }

            var alreadyMember = await _unitOfWork.WorkspaceMembers.AnyAsync(
                wm => wm.WorkspaceId == model.WorkspaceId && wm.UserId == targetUser.Id);

            if (alreadyMember)
            {
                TempData["Error"] = $"{targetUser.FullName} is already a member or has a pending invite in this workspace.";
                return RedirectToAction(nameof(Index), new { workspaceId = model.WorkspaceId });
            }

            var workspace = await _unitOfWork.Workspaces.GetAsync(w => w.Id == model.WorkspaceId);
            var inviter = await _userManager.GetUserAsync(User);
            var inviterName = inviter?.FullName ?? "A workspace admin";
            var now = DateTime.UtcNow;

            await _unitOfWork.WorkspaceMembers.AddAsync(new WorkspaceMember
            {
                WorkspaceId = model.WorkspaceId,
                UserId = targetUser.Id,
                Role = model.Role,
                InvitationStatus = "Pending",
                JoinedAt = now
            });

            if (model.TeamId.HasValue)
            {
                var teamExists = await _unitOfWork.Teams.AnyAsync(
                    t => t.Id == model.TeamId.Value && t.WorkspaceId == model.WorkspaceId);

                if (teamExists)
                {
                    await _unitOfWork.TeamMembers.AddAsync(new TeamMember
                    {
                        TeamId = model.TeamId.Value,
                        UserId = targetUser.Id
                    });
                }
            }

            await _unitOfWork.Notifications.AddAsync(new Notification
            {
                RecipientUserId = targetUser.Id,
                ActorUserId = inviter?.Id,
                Type = "Assignment",
                Title = "Workspace Invitation",
                Message = $"{inviterName} invited you to join {workspace?.Name ?? "a workspace"} as {model.Role}.",
                IsRead = false,
                CreatedAt = now
            });

            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Invitation sent to {targetUser.FullName} ({targetUser.Email}).";
            return RedirectToAction(nameof(Index), new { workspaceId = model.WorkspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateRole(int workspaceId, string userId, string role)
        {
            if (!await CanManageWorkspaceAsync(workspaceId))
            {
                return Forbid();
            }

            if (!AssignableRoles.Contains(role))
            {
                TempData["Error"] = "Invalid role selected.";
                return RedirectToAction(nameof(Index), new { workspaceId });
            }

            var member = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId && wm.UserId == userId,
                tracked: true);

            if (member == null) return NotFound();

            if (member.Role == "Owner")
            {
                TempData["Error"] = "Workspace owner role cannot be changed.";
                return RedirectToAction(nameof(Index), new { workspaceId });
            }

            member.Role = role;
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Member role updated.";
            return RedirectToAction(nameof(Index), new { workspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ApproveInvite(int workspaceId, string userId)
        {
            if (!await CanManageWorkspaceAsync(workspaceId))
            {
                return Forbid();
            }

            var member = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId && wm.UserId == userId,
                includeProperties: "Workspace",
                tracked: true);

            if (member == null) return NotFound();

            var now = DateTime.UtcNow;
            member.InvitationStatus = "Active";
            member.JoinedAt = now;

            await _unitOfWork.Notifications.AddAsync(new Notification
            {
                RecipientUserId = userId,
                ActorUserId = _userManager.GetUserId(User),
                Type = "Status",
                Title = "Workspace Access Activated",
                Message = $"Your membership in {member.Workspace?.Name ?? "the workspace"} is now active.",
                IsRead = false,
                CreatedAt = now
            });

            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Member invitation approved and activated.";
            return RedirectToAction(nameof(Index), new { workspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ResendInvite(int workspaceId, string userId)
        {
            if (!await CanManageWorkspaceAsync(workspaceId))
            {
                return Forbid();
            }

            var member = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId && wm.UserId == userId,
                includeProperties: "User,Workspace",
                tracked: true);

            if (member == null) return NotFound();

            if (member.InvitationStatus == "Pending")
            {
                var inviter = await _userManager.GetUserAsync(User);
                var inviterName = inviter?.FullName ?? "A workspace admin";
                var now = DateTime.UtcNow;

                member.JoinedAt = now;

                await _unitOfWork.Notifications.AddAsync(new Notification
                {
                    RecipientUserId = userId,
                    ActorUserId = inviter?.Id,
                    Type = "Assignment",
                    Title = "Workspace Invitation Reminder",
                    Message = $"{inviterName} reminded you to join {member.Workspace?.Name ?? "a workspace"} as {member.Role}.",
                    IsRead = false,
                    CreatedAt = now
                });

                await _unitOfWork.SaveAsync();
                TempData["Success"] = $"Invitation resent to {member.User?.Email}.";
            }

            return RedirectToAction(nameof(Index), new { workspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RemoveMember(int workspaceId, string userId)
        {
            if (!await CanManageWorkspaceAsync(workspaceId))
            {
                return Forbid();
            }

            var currentUserId = _userManager.GetUserId(User);
            var member = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId && wm.UserId == userId,
                tracked: true);

            if (member == null) return NotFound();

            if (member.Role == "Owner" || member.UserId == currentUserId)
            {
                TempData["Error"] = "You cannot remove the workspace owner or yourself.";
                return RedirectToAction(nameof(Index), new { workspaceId });
            }

            var workspaceTeams = await _unitOfWork.Teams.GetAllAsync(t => t.WorkspaceId == workspaceId);
            var workspaceTeamIds = workspaceTeams.Select(t => t.Id).ToHashSet();

            if (workspaceTeamIds.Count > 0)
            {
                var memberTeamLinks = await _unitOfWork.TeamMembers.GetAllAsync(
                    tm => tm.UserId == userId && workspaceTeamIds.Contains(tm.TeamId),
                    tracked: true);

                _unitOfWork.TeamMembers.RemoveRange(memberTeamLinks);
            }

            _unitOfWork.WorkspaceMembers.Remove(member);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Member removed from workspace.";
            return RedirectToAction(nameof(Index), new { workspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> CreateTeam(CreateTeamVM model)
        {
            if (!await CanManageWorkspaceAsync(model.WorkspaceId))
            {
                return Forbid();
            }

            if (!ModelState.IsValid)
            {
                TempData["Error"] = "Enter a valid team name.";
                return RedirectToAction(nameof(Index), new { workspaceId = model.WorkspaceId });
            }

            var team = new Team
            {
                WorkspaceId = model.WorkspaceId,
                Name = model.Name.Trim(),
                Description = model.Description?.Trim()
            };

            await _unitOfWork.Teams.AddAsync(team);
            await _unitOfWork.SaveAsync();

            TempData["Success"] = $"Team '{team.Name}' created.";
            return RedirectToAction(nameof(Index), new { workspaceId = model.WorkspaceId });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> AssignTeam(int workspaceId, string userId, int? teamId)
        {
            if (!await CanManageWorkspaceAsync(workspaceId))
            {
                return Forbid();
            }

            var workspaceTeams = await _unitOfWork.Teams.GetAllAsync(t => t.WorkspaceId == workspaceId);
            var workspaceTeamIds = workspaceTeams.Select(t => t.Id).ToHashSet();

            if (workspaceTeamIds.Count > 0)
            {
                var existingLinks = await _unitOfWork.TeamMembers.GetAllAsync(
                    tm => tm.UserId == userId && workspaceTeamIds.Contains(tm.TeamId),
                    tracked: true);

                _unitOfWork.TeamMembers.RemoveRange(existingLinks);
            }

            if (teamId.HasValue && workspaceTeamIds.Contains(teamId.Value))
            {
                await _unitOfWork.TeamMembers.AddAsync(new TeamMember
                {
                    TeamId = teamId.Value,
                    UserId = userId
                });
            }

            await _unitOfWork.SaveAsync();

            TempData["Success"] = "Member team assignment updated.";
            return RedirectToAction(nameof(Index), new { workspaceId });
        }

        private async Task<bool> CanManageWorkspaceAsync(int workspaceId)
        {
            var userId = _userManager.GetUserId(User);
            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == workspaceId && wm.UserId == userId && wm.InvitationStatus == "Active");

            return membership != null && (membership.Role == "Owner" || membership.Role == "Admin");
        }

        private static int RoleOrder(string role) => role switch
        {
            "Owner" => 0,
            "Admin" => 1,
            "Member" => 2,
            _ => 3
        };

        private static string GetInitials(string fullName)
        {
            if (string.IsNullOrWhiteSpace(fullName)) return "TF";

            var parts = fullName.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
            return parts.Length == 1
                ? parts[0][..Math.Min(2, parts[0].Length)].ToUpperInvariant()
                : $"{parts[0][0]}{parts[^1][0]}".ToUpperInvariant();
        }

        private static string FormatRelativeDate(DateTime utcDate, DateTime now)
        {
            var days = (int)Math.Floor((now.Date - utcDate.Date).TotalDays);
            return days switch
            {
                <= 0 => "Today",
                1 => "Yesterday",
                < 30 => $"{days} days ago",
                _ => utcDate.ToString("MMM dd, yyyy")
            };
        }
    }
}