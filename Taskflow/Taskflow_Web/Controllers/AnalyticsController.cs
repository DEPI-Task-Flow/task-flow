using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.ViewModels.Analytics;

namespace Taskflow_Web.Controllers
{
    public class AnalyticsController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;

        private static readonly JsonSerializerOptions CamelJsonOptions = new()
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        public AnalyticsController(
            IUnitOfWork unitOfWork,
            UserManager<ApplicationUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        [HttpGet]
        public async Task<IActionResult> Index(int projectId)
        {
            var currentUserId = _userManager.GetUserId(User);

            var project = await _unitOfWork.Projects.GetAsync(
                filter: p => p.Id == projectId,
                includeProperties: "Workspace");

            if (project == null) return NotFound();

            var membership = await _unitOfWork.WorkspaceMembers.GetAsync(
                wm => wm.WorkspaceId == project.WorkspaceId &&
                      wm.UserId == currentUserId &&
                      wm.InvitationStatus == "Active");

            if (membership == null) return Forbid();

            var tasks = (await _unitOfWork.TaskItems.GetAllAsync(
                filter: t => t.ProjectId == project.Id && !t.IsArchived,
                includeProperties: "BoardColumn,Assignments.User"
            )).ToList();

            var workspaceMemberships = (await _unitOfWork.WorkspaceMembers.GetAllAsync(
                filter: wm => wm.WorkspaceId == project.WorkspaceId && wm.InvitationStatus == "Active",
                includeProperties: "User"
            )).ToList();

            var workspaceTeams = (await _unitOfWork.Teams.GetAllAsync(
                filter: t => t.WorkspaceId == project.WorkspaceId)).ToList();

            var teamIds = workspaceTeams.Select(t => t.Id).ToHashSet();
            var teamMemberships = teamIds.Count > 0
                ? (await _unitOfWork.TeamMembers.GetAllAsync(
                    filter: tm => teamIds.Contains(tm.TeamId),
                    includeProperties: "Team")).ToList()
                : new List<TeamMember>();

            var teamNameByUserId = teamMemberships
                .GroupBy(tm => tm.UserId)
                .ToDictionary(g => g.Key, g => g.First().Team?.Name);

            var roleByUserId = workspaceMemberships
                .ToDictionary(wm => wm.UserId, wm => wm.Role);

            var now = DateTime.UtcNow;
            var today = now.Date;
            var weekAgo = today.AddDays(-7);

            // Classify each task by column/status
            string ResolveStatus(TaskItem t) => (t.BoardColumn?.Name ?? t.Status ?? "To Do").Trim();
            bool IsDone(TaskItem t) => string.Equals(ResolveStatus(t), "Done", StringComparison.OrdinalIgnoreCase);
            bool IsInReview(TaskItem t) => string.Equals(ResolveStatus(t), "In Review", StringComparison.OrdinalIgnoreCase);
            bool IsInProgress(TaskItem t) => string.Equals(ResolveStatus(t), "In Progress", StringComparison.OrdinalIgnoreCase);
            bool IsOverdue(TaskItem t) => !IsDone(t) && t.DueDate.HasValue && t.DueDate.Value.Date < today;

            var totalCount = tasks.Count;
            var doneCount = tasks.Count(IsDone);
            var inProgressCount = tasks.Count(IsInProgress);
            var inReviewCount = tasks.Count(IsInReview);
            var todoCount = Math.Max(0, totalCount - doneCount - inProgressCount - inReviewCount);

            var overdueTasks = tasks.Where(IsOverdue).ToList();
            var overdueCount = overdueTasks.Count;
            var criticalBlockersCount = overdueTasks.Count(t =>
                string.Equals(t.Priority, "Critical", StringComparison.OrdinalIgnoreCase));

            var scopedCount = tasks.Count(t => t.DueDate.HasValue || t.StartDate.HasValue);
            var addedThisWeek = tasks.Count(t => t.CreatedAt.Date >= weekAgo);
            var completedRecent = tasks.Count(t => IsDone(t) && (t.DueDate ?? t.CreatedAt).Date >= weekAgo);

            var completedPct = totalCount > 0 ? Math.Round(doneCount * 100.0 / totalCount, 1) : 0;
            var inProgressPct = totalCount > 0 ? Math.Round(inProgressCount * 100.0 / totalCount, 1) : 0;
            var overdueRiskPct = totalCount > 0 ? Math.Round(overdueCount * 100.0 / totalCount, 1) : 0;

            var statusBreakdown = new List<StatusBreakdownItemVM>
            {
                new()
                {
                    Key = "done",
                    Label = "Completed",
                    Count = doneCount,
                    Percent = totalCount > 0 ? (int)Math.Round(doneCount * 100.0 / totalCount) : 0,
                    ColorHex = "#1A1A1A"
                },
                new()
                {
                    Key = "progress",
                    Label = "In Progress",
                    Count = inProgressCount,
                    Percent = totalCount > 0 ? (int)Math.Round(inProgressCount * 100.0 / totalCount) : 0,
                    ColorHex = "#0067B8"
                },
                new()
                {
                    Key = "review",
                    Label = "In Review",
                    Count = inReviewCount,
                    Percent = totalCount > 0 ? (int)Math.Round(inReviewCount * 100.0 / totalCount) : 0,
                    ColorHex = "#D97706"
                },
                new()
                {
                    Key = "todo",
                    Label = "To Do",
                    Count = todoCount,
                    Percent = totalCount > 0 ? (int)Math.Round(todoCount * 100.0 / totalCount) : 0,
                    ColorHex = "#D4D4D4"
                }
            };

            // Per-member workload breakdown
            var memberWorkloads = workspaceMemberships
                .Where(wm => wm.User != null)
                .Select(wm =>
                {
                    var u = wm.User;
                    var assigned = tasks.Where(t => t.Assignments.Any(a => a.UserId == u.Id)).ToList();
                    var mDone = assigned.Count(IsDone);
                    var mOverdue = assigned.Count(IsOverdue);
                    var mInProgress = Math.Max(0, assigned.Count - mDone - mOverdue);

                    teamNameByUserId.TryGetValue(u.Id, out var teamName);
                    roleByUserId.TryGetValue(u.Id, out var wsRole);

                    return new MemberWorkloadVM
                    {
                        UserId = u.Id,
                        FullName = u.FullName,
                        Initials = GetInitials(u.FullName),
                        AvatarVariant = GetAvatarVariant(u.Id),
                        RoleOrTeam = !string.IsNullOrWhiteSpace(teamName) ? teamName : (wsRole ?? "Member"),
                        TotalTasks = assigned.Count,
                        CompletedCount = mDone,
                        InProgressCount = mInProgress,
                        OverdueCount = mOverdue
                    };
                })
                .OrderByDescending(m => m.TotalTasks)
                .ThenBy(m => m.FullName)
                .Take(6)
                .ToList();

            // Build timeline window (default 28-day window covering project dates)
            var earliestTaskDate = tasks.Any()
                ? tasks.Min(t => (t.StartDate ?? t.CreatedAt).Date)
                : today.AddDays(-21);
            var latestTaskDate = tasks.Any()
                ? tasks.Max(t => (t.DueDate ?? t.StartDate ?? t.CreatedAt).Date)
                : today.AddDays(7);

            var windowStart = project.StartDate?.Date ?? (earliestTaskDate < today ? earliestTaskDate : today.AddDays(-20));
            var windowEnd = project.EndDate?.Date ?? (latestTaskDate > today ? latestTaskDate : today.AddDays(7));

            if ((windowEnd - windowStart).TotalDays < 14)
            {
                windowEnd = windowStart.AddDays(27);
            }
            if ((windowEnd - windowStart).TotalDays > 90)
            {
                windowStart = windowEnd.AddDays(-89);
            }

            var totalSpanDays = Math.Max(1, (int)(windowEnd - windowStart).TotalDays);
            var completedTasks = tasks.Where(IsDone).ToList();

            DateTime CompletionStamp(TaskItem t) => (t.DueDate ?? t.StartDate ?? t.CreatedAt).Date;

            // 1. Cumulative series (7–8 evenly spaced checkpoints + Today)
            var checkpointDates = new SortedSet<DateTime> { windowStart, windowEnd };
            for (var step = 1; step <= 6; step++)
            {
                var offset = (int)Math.Round(totalSpanDays * (step / 7.0));
                checkpointDates.Add(windowStart.AddDays(offset));
            }
            if (today >= windowStart && today <= windowEnd)
            {
                checkpointDates.Add(today);
            }

            var cumulativeSeries = checkpointDates.Select(date =>
            {
                var elapsedFraction = Math.Clamp((date - windowStart).TotalDays / totalSpanDays, 0, 1);
                var actual = date > today
                    ? doneCount
                    : completedTasks.Count(t => CompletionStamp(t) <= date);

                return new ProgressPointVM
                {
                    Label = date.ToString("MMM d"),
                    DateIso = date.ToString("yyyy-MM-dd"),
                    Actual = actual,
                    Ideal = Math.Round(totalCount * elapsedFraction, 1),
                    IsToday = date == today,
                    Callout = date == today ? $"{date:MMM d}: Today" : null
                };
            }).ToList();

            // 2. Weekly series (completed tasks per 7-day bucket)
            var weeklySeries = new List<ProgressPointVM>();
            var weekCursor = windowStart;
            var weekIndex = 1;
            var totalWeeks = Math.Max(1, (int)Math.Ceiling((totalSpanDays + 1) / 7.0));
            var idealPerWeek = totalCount > 0 ? Math.Round((double)totalCount / totalWeeks, 1) : 0;

            while (weekCursor <= windowEnd)
            {
                var bucketEnd = weekCursor.AddDays(6);
                if (bucketEnd > windowEnd) bucketEnd = windowEnd;

                var countInWeek = completedTasks.Count(t =>
                {
                    var d = CompletionStamp(t);
                    return d >= weekCursor && d <= bucketEnd;
                });

                weeklySeries.Add(new ProgressPointVM
                {
                    Label = $"W{weekIndex} ({weekCursor:MMM d})",
                    DateIso = weekCursor.ToString("yyyy-MM-dd"),
                    Actual = countInWeek,
                    Ideal = idealPerWeek,
                    IsToday = today >= weekCursor && today <= bucketEnd,
                    Callout = today >= weekCursor && today <= bucketEnd ? "Current Week" : null
                });

                weekCursor = weekCursor.AddDays(7);
                weekIndex++;
            }

            // 3. Daily series (last 14 days up to today)
            var dailyStart = today.AddDays(-13);
            var idealPerDay = totalCount > 0 ? Math.Round((double)totalCount / Math.Max(1, totalSpanDays), 1) : 0;
            var dailySeries = Enumerable.Range(0, 14).Select(i =>
            {
                var date = dailyStart.AddDays(i);
                var countOnDay = completedTasks.Count(t => CompletionStamp(t) == date);

                return new ProgressPointVM
                {
                    Label = date.ToString("MMM d"),
                    DateIso = date.ToString("yyyy-MM-dd"),
                    Actual = countOnDay,
                    Ideal = idealPerDay,
                    IsToday = date == today,
                    Callout = date == today ? $"{date:MMM d}: Today" : null
                };
            }).ToList();

            var chartPayload = new
            {
                totalScope = totalCount,
                statusBreakdown,
                series = new
                {
                    cumulative = cumulativeSeries,
                    weekly = weeklySeries,
                    daily = dailySeries
                }
            };

            var vm = new AnalyticsDashboardVM
            {
                Workspace = project.Workspace,
                Project = project,
                CurrentUserRole = membership.Role,
                TotalTasksCount = totalCount,
                AddedThisWeekCount = addedThisWeek,
                ScopedPercent = totalCount > 0 ? (int)Math.Round(scopedCount * 100.0 / totalCount) : 100,
                CompletedTasksCount = doneCount,
                CompletedThisWeekCount = completedRecent,
                CompletedPercent = completedPct,
                InProgressTasksCount = inProgressCount,
                InProgressPercent = inProgressPct,
                IsOnTrack = overdueRiskPct <= 15,
                OverdueTasksCount = overdueCount,
                CriticalBlockersCount = criticalBlockersCount,
                OverdueRiskPercent = overdueRiskPct,
                StatusBreakdown = statusBreakdown,
                MemberWorkloads = memberWorkloads,
                ChartDateRangeLabel = $"{windowStart:MMM d} – {windowEnd:MMM d}",
                ChartDataJson = JsonSerializer.Serialize(chartPayload, CamelJsonOptions)
            };

            return View(vm);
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

            string[] variants = { "black", "light", "blue", "slate" };
            var hash = Math.Abs(userId.GetHashCode());
            return variants[hash % variants.Length];
        }
    }
}