namespace Taskflow_Model.ViewModels.Teams
{
    public class TeamMemberRowVM
    {
        public string UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string Initials { get; set; }
        public bool IsCurrentUser { get; set; }

        public string Role { get; set; }
        public string InvitationStatus { get; set; }

        public int? TeamId { get; set; }
        public string TeamName { get; set; }
        public string TeamDescription { get; set; }

        public DateTime JoinedAt { get; set; }
        public string JoinedLabel { get; set; }
    }
}