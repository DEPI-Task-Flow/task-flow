namespace Taskflow_Model.ViewModels.Analytics
{
    public class MemberWorkloadVM
    {
        public string UserId { get; set; }
        public string FullName { get; set; }
        public string Initials { get; set; }
        public string AvatarVariant { get; set; }
        public string RoleOrTeam { get; set; }

        public int TotalTasks { get; set; }
        public int CompletedCount { get; set; }
        public int InProgressCount { get; set; }
        public int OverdueCount { get; set; }

        public double CompletedPct => TotalTasks > 0 ? Math.Round(CompletedCount * 100.0 / TotalTasks, 1) : 0;
        public double InProgressPct => TotalTasks > 0 ? Math.Round(InProgressCount * 100.0 / TotalTasks, 1) : 0;
        public double OverduePct => TotalTasks > 0 ? Math.Round(OverdueCount * 100.0 / TotalTasks, 1) : 0;
    }
}