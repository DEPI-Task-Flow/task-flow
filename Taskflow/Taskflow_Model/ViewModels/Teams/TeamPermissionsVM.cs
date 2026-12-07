using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Teams
{
    public class TeamPermissionsVM
    {
        public Workspace ActiveWorkspace { get; set; }
        public List<Team> Teams { get; set; } = new List<Team>();
        public List<TeamMemberRowVM> Members { get; set; } = new List<TeamMemberRowVM>();

        public string CurrentUserRole { get; set; }
        public bool CanManageTeam =>
            CurrentUserRole == "Owner" || CurrentUserRole == "Admin";

        // KPI Metrics
        public int TotalMembersCount { get; set; }
        public int NewThisMonthCount { get; set; }
        public int ActiveUsersCount { get; set; }
        public double ActiveRatePercent { get; set; }
        public int PendingInvitesCount { get; set; }
        public double PendingRatePercent { get; set; }
        public int TeamsCount { get; set; }

        // Seat Allocations
        public int OwnerSeatsCount { get; set; }
        public int AdminSeatsCount { get; set; }
        public int StandardSeatsCount { get; set; }

        // Filter, Sort & Pagination State
        public string SearchQuery { get; set; }
        public string RoleFilter { get; set; } = "All";
        public string StatusFilter { get; set; } = "All";
        public string SortBy { get; set; } = "recent";
        public int CurrentPage { get; set; } = 1;
        public int PageSize { get; set; } = 8;
        public int TotalFilteredCount { get; set; }

        public int TotalPages =>
            Math.Max(1, (int)Math.Ceiling((double)TotalFilteredCount / PageSize));

        public int ShowingFrom =>
            TotalFilteredCount == 0 ? 0 : ((CurrentPage - 1) * PageSize) + 1;

        public int ShowingTo =>
            Math.Min(CurrentPage * PageSize, TotalFilteredCount);
    }
}