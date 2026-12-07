using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Gantt
{
    public class GanttChartVM
    {
        public Workspace Workspace { get; set; }
        public Project Project { get; set; }
        public List<BoardColumn> Columns { get; set; } = new List<BoardColumn>();
        public List<ApplicationUser> WorkspaceMembers { get; set; } = new List<ApplicationUser>();

        public string CurrentUserRole { get; set; }
        public bool CanEditTasks => CurrentUserRole != "Viewer";
        public bool CanManageAssignees => CurrentUserRole == "Owner" || CurrentUserRole == "Admin";
        public bool CanManageTags => CurrentUserRole == "Owner" || CurrentUserRole == "Admin";
        public bool CanDragDrop { get; set; }

        public string AssigneeFilter { get; set; } = "All";
        public string TodayIso { get; set; }
        public string DefaultWindowStartIso { get; set; }

        public string PhasesJson { get; set; }
    }
}