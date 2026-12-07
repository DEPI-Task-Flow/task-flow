namespace Taskflow_Model.ViewModels.Analytics
{
    public class StatusBreakdownItemVM
    {
        public string Key { get; set; }      // "done", "progress", "review", "todo"
        public string Label { get; set; }
        public int Count { get; set; }
        public int Percent { get; set; }
        public string ColorHex { get; set; }
    }
}