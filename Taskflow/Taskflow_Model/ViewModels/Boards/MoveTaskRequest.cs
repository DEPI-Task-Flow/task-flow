namespace Taskflow_Model.ViewModels.Boards
{
    public class MoveTaskRequest
    {
        public int TaskId { get; set; }
        public int TargetColumnId { get; set; }
        public List<int> OrderedTaskIds { get; set; } = new List<int>();
    }
}