using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Workspaces
{
    public class WorkspaceDirectoryVM
    {
        public List<Workspace> Workspaces { get; set; } = new List<Workspace>();
        public Workspace ActiveWorkspace { get; set; }
        public List<ProjectCardVM> Projects { get; set; } = new List<ProjectCardVM>();

        public string CurrentUserRole { get; set; }
        public bool CanManageWorkspace =>
            CurrentUserRole == "Owner" || CurrentUserRole == "Admin";
        public bool CanDeleteWorkspace { get; set; }

        // Summary KPIs
        public int TotalProjectsCount { get; set; }
        public int ActiveProjectsCount { get; set; }
        public int InReviewProjectsCount { get; set; }
        public int CompletedProjectsCount { get; set; }
        public int TotalMembersCount { get; set; }

        // Filter, Sort & Pagination State
        public string SearchQuery { get; set; }
        public string StatusFilter { get; set; } = "All";
        public string SortBy { get; set; } = "updated";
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