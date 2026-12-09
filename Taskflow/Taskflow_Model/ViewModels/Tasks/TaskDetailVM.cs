using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Tasks
{
    public class TaskDetailVM
    {
        public int Id { get; set; }
        public string TaskKey { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
        public int BoardColumnId { get; set; }
        public string Status { get; set; }
        public string Priority { get; set; }
        public decimal EstimatedHours { get; set; }

        public DateTime? StartDate { get; set; }
        public DateTime? DueDate { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsOverdue { get; set; }

        public string ReporterName { get; set; }
        public string ReporterInitials { get; set; }
        public string ReporterAvatarVariant { get; set; }
        public string LastActivityLabel { get; set; }

        public Workspace Workspace { get; set; }
        public Project Project { get; set; }
        public List<BoardColumn> Columns { get; set; } = new List<BoardColumn>();
        public List<ApplicationUser> AvailableMembers { get; set; } = new List<ApplicationUser>();

        public List<TaskAssigneeVM> Assignees { get; set; } = new List<TaskAssigneeVM>();
        public List<TaskSubtaskVM> Subtasks { get; set; } = new List<TaskSubtaskVM>();
        public List<TaskCommentVM> Comments { get; set; } = new List<TaskCommentVM>();
        public List<TaskLabelVM> Labels { get; set; } = new List<TaskLabelVM>();

        public string CurrentUserRole { get; set; }
        public bool CanEditTasks => CurrentUserRole != "Viewer";
        public bool CanManageAssignees => CurrentUserRole == "Owner" || CurrentUserRole == "Admin";
        public bool CanManageTags => CurrentUserRole == "Owner" || CurrentUserRole == "Admin";
        public bool CanChangeStatus { get; set; }
        public bool CanChangePriority { get; set; }
        public bool CanEditDescription { get; set; }

        public int SubtasksDone => Subtasks.Count(s => s.IsCompleted);
        public int SubtasksTotal => Subtasks.Count;
        public int SubtasksPercent =>
            SubtasksTotal > 0 ? (int)Math.Round(SubtasksDone * 100.0 / SubtasksTotal) : 0;
    }
}