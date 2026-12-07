using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Boards
{
    public class KanbanBoardVM
    {
        public Workspace Workspace { get; set; }
        public Project Project { get; set; }
        public Board Board { get; set; }

        public List<KanbanColumnVM> Columns { get; set; } = new List<KanbanColumnVM>();
        public List<ApplicationUser> WorkspaceMembers { get; set; } = new List<ApplicationUser>();

        public string CurrentUserRole { get; set; }
        public bool CanEditTasks => CurrentUserRole != "Viewer";

        // Filter & Count State
        public string SearchQuery { get; set; }
        public string PriorityFilter { get; set; } = "All";
        public string AssigneeFilter { get; set; } = "All";
        public bool OnlyMyTasks { get; set; }
        public string SortBy { get; set; }

        public int VisibleTasksCount { get; set; }
        public int TotalTasksCount { get; set; }

        public bool HasActiveFilters =>
            !string.IsNullOrWhiteSpace(SearchQuery) ||
            PriorityFilter != "All" ||
            AssigneeFilter != "All" ||
            OnlyMyTasks;
    }
}