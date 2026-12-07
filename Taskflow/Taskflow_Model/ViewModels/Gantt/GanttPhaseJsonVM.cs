namespace Taskflow_Model.ViewModels.Gantt
{
    public class GanttPhaseJsonVM
    {
        public string Id { get; set; }
        public string Title { get; set; }
        public List<GanttTaskJsonVM> Tasks { get; set; } = new List<GanttTaskJsonVM>();
        public GanttMilestoneJsonVM Milestone { get; set; }
    }
}