namespace Taskflow_Model.ViewModels.Boards
{
    public class KanbanTaskCardVM
    {
        public int Id { get; set; }
        public string TaskKey { get; set; }
        public int BoardColumnId { get; set; }
        public string Title { get; set; }
        public string Priority { get; set; }
        public string Status { get; set; }
        public int PositionOrder { get; set; }

        public List<string> Tags { get; set; } = new List<string>();

        public int SubtasksDone { get; set; }
        public int SubtasksTotal { get; set; }
        public int SubtaskPercent =>
            SubtasksTotal > 0 ? (int)Math.Round(SubtasksDone * 100.0 / SubtasksTotal) : 0;

        public bool ShowProgressBar =>
            SubtasksTotal > 0 &&
            string.Equals(Status, "In Progress", StringComparison.OrdinalIgnoreCase);

        public string SubtasksLabel =>
            SubtasksTotal > 0 && SubtasksDone == SubtasksTotal
                ? $"{SubtasksDone}/{SubtasksTotal} subtasks ready"
                : $"{SubtasksDone}/{SubtasksTotal} subtasks";

        public string DueLabel { get; set; }
        public bool IsOverdue { get; set; }
        public bool IsDone { get; set; }

        public int CommentsCount { get; set; }
        public int AttachmentsCount { get; set; }

        public string AssigneeInitials { get; set; }
        public string AssigneeName { get; set; }
        public string AvatarVariant { get; set; } = "black";
        public int ExtraAssigneesCount { get; set; }
    }
}