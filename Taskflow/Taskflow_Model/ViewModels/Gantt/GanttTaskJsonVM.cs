namespace Taskflow_Model.ViewModels.Gantt
{
    public class GanttTaskJsonVM
    {
        public int Id { get; set; }
        public string TaskKey { get; set; }
        public string PhaseId { get; set; }
        public string Title { get; set; }
        public string Status { get; set; }
        public string Priority { get; set; }
        public string VisualState { get; set; } // "done", "progress", "planned"
        public int Progress { get; set; }
        public bool IsCritical { get; set; }

        public string StartDate { get; set; }   // yyyy-MM-dd
        public string EndDate { get; set; }     // yyyy-MM-dd
        public bool IsUnscheduled { get; set; }

        public string AssigneeId { get; set; }
        public string AssigneeInitials { get; set; }
        public string AssigneeName { get; set; }

        public string DetailsUrl { get; set; }
    }
}