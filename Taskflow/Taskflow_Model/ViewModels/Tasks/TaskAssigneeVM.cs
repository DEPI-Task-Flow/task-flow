namespace Taskflow_Model.ViewModels.Tasks
{
    public class TaskAssigneeVM
    {
        public string UserId { get; set; }
        public string FullName { get; set; }
        public string Initials { get; set; }
        public string AvatarVariant { get; set; }
        public string RoleLabel { get; set; }
        public bool IsPrimary { get; set; }
    }
}