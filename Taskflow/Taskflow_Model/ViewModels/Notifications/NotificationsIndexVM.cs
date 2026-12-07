using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.ViewModels.Notifications
{
    public class NotificationsIndexVM
    {
        public Workspace ActiveWorkspace { get; set; }
        public string CurrentUserRole { get; set; } = "Member";

        public string ActiveTab { get; set; } = "all";   
        public string TypeFilter { get; set; } = "all";  
        public int HistoryDays { get; set; } = 7;        

        public int AllCount { get; set; }
        public int UnreadCount { get; set; }
        public int VisibleCount { get; set; }
        public int ActiveProjectsCount { get; set; }

        public List<PendingWorkspaceInviteVM> PendingInvites { get; set; } = new List<PendingWorkspaceInviteVM>();
        public List<NotificationGroupVM> Groups { get; set; } = new List<NotificationGroupVM>();
    }
}