namespace Taskflow_Model.ViewModels.Analytics
{
    public class ProgressPointVM
    {
        public string Label { get; set; }
        public string DateIso { get; set; }
        public int Actual { get; set; }
        public double Ideal { get; set; }
        public bool IsToday { get; set; }
        public string Callout { get; set; }
    }
}