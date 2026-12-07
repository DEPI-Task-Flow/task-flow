using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Teams
{
    public class InviteMemberVM
    {
        public int WorkspaceId { get; set; }

        [Required, EmailAddress]
        public string Email { get; set; }

        [Required, MaxLength(30)]
        public string Role { get; set; } = "Member";

        public int? TeamId { get; set; }
    }
}