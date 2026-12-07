namespace Taskflow_Model.ViewModels.Notifications
{
    public class NotificationItemVM
    {
        public int Id { get; set; }
        public string GroupKey { get; set; }     // "today", "yesterday", "earlier", "older"
        public string TypeSlug { get; set; }     // "assignment", "mention", "deadline", "status", "resolved", "comment", "milestone"
        public bool IsRead { get; set; }
        public bool IsUrgent => TypeSlug == "deadline";

        public string Title { get; set; }
        public string Message { get; set; }
        public string Quote { get; set; }

        public string ReferenceKey { get; set; } // e.g., CLD-1048 or PRJ-CLD-102
        public string ContextLabel { get; set; } // Project / team context
        public string RelativeTime { get; set; }

        public int? TaskId { get; set; }
    }
}