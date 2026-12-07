namespace Taskflow_Model.ViewModels.Boards
{
    public class KanbanColumnVM
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int PositionOrder { get; set; }
        public string ColorHex { get; set; }
        public List<KanbanTaskCardVM> Tasks { get; set; } = new List<KanbanTaskCardVM>();
    }
}