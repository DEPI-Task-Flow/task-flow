namespace Taskflow_Model.ViewModels.Gantt
{
    public class RescheduleTaskRequest
    {
        public int TaskId { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime DueDate { get; set; }
    }
}