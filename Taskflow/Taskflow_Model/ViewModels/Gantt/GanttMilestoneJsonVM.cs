namespace Taskflow_Model.ViewModels.Gantt
{
    public class GanttMilestoneJsonVM
    {
        public string Id { get; set; }
        public string PhaseId { get; set; }
        public string Title { get; set; }
        public string ShortLabel { get; set; }
        public string Date { get; set; }        // yyyy-MM-dd
        public bool IsCompleted { get; set; }
        public bool IsCritical { get; set; }
        public int? DependsOnTaskId { get; set; }
    }
}