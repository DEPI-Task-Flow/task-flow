using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Analytics
{
    public class AnalyticsDashboardVM
    {
        public Workspace Workspace { get; set; }
        public Project Project { get; set; }
        public string CurrentUserRole { get; set; }

        // KPI Metrics
        public int TotalTasksCount { get; set; }
        public int AddedThisWeekCount { get; set; }
        public int ScopedPercent { get; set; }

        public int CompletedTasksCount { get; set; }
        public int CompletedThisWeekCount { get; set; }
        public double CompletedPercent { get; set; }

        public int InProgressTasksCount { get; set; }
        public double InProgressPercent { get; set; }
        public bool IsOnTrack { get; set; }

        public int OverdueTasksCount { get; set; }
        public int CriticalBlockersCount { get; set; }
        public double OverdueRiskPercent { get; set; }

        // Mid-Section Widgets
        public List<StatusBreakdownItemVM> StatusBreakdown { get; set; } = new List<StatusBreakdownItemVM>();
        public List<MemberWorkloadVM> MemberWorkloads { get; set; } = new List<MemberWorkloadVM>();

        // Progress Chart Meta & JSON Payload
        public string ChartDateRangeLabel { get; set; }
        public string ChartDataJson { get; set; }
    }
}