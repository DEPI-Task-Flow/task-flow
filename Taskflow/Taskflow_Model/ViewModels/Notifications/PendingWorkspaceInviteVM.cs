namespace Taskflow_Model.ViewModels.Notifications
{
    public class PendingWorkspaceInviteVM
    {
        public int WorkspaceId { get; set; }
        public string WorkspaceName { get; set; }
        public string Role { get; set; }
        public DateTime InvitedAt { get; set; }
    }
}