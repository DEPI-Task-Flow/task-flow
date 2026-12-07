namespace Taskflow_Model.ViewModels.Workspaces
{
    public class ProjectCardVM
    {
        public int Id { get; set; }
        public int WorkspaceId { get; set; }
        public string KeyPrefix { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public string Status { get; set; }
        public bool IsArchived { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }

        public int CompletedTasksCount { get; set; }
        public int TotalTasksCount { get; set; }
        public int ProgressPercent { get; set; }

        public List<string> MemberInitials { get; set; } = new List<string>();
        public int ExtraMembersCount { get; set; }
        public string DueLabel { get; set; }
    }
}