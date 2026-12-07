namespace Taskflow_Model.ViewModels.Tasks
{
    public class TaskCommentVM
    {
        public int Id { get; set; }
        public string AuthorId { get; set; }
        public string AuthorName { get; set; }
        public string AuthorInitials { get; set; }
        public string AvatarVariant { get; set; }
        public string AuthorRole { get; set; }
        public string Content { get; set; }
        public string RelativeTime { get; set; }
        public bool CanDelete { get; set; }
    }
}