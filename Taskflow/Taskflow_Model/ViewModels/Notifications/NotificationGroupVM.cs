namespace Taskflow_Model.ViewModels.Notifications
{
    public class NotificationGroupVM
    {
        public string Key { get; set; }          // "today", "yesterday", "earlier", "older"
        public string Title { get; set; }        // "TODAY", "YESTERDAY", "EARLIER THIS WEEK", "OLDER (30 DAYS)"
        public int TotalCount => Items.Count;
        public bool HasUnread => Items.Any(i => !i.IsRead);
        public List<NotificationItemVM> Items { get; set; } = new List<NotificationItemVM>();
    }
}