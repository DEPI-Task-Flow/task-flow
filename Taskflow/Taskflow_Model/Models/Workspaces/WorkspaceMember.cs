using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Taskflow_Model.Models.Workspaces
{
    public class WorkspaceMember
    {
        public int WorkspaceId { get; set; }

        [Required]
        public string UserId { get; set; }

        [Required, MaxLength(30)]
        public string Role { get; set; } = "Member";

        [Required, MaxLength(30)]
        public string InvitationStatus { get; set; } = "Pending";

        public DateTime JoinedAt { get; set; } = DateTime.UtcNow;

        public Workspace Workspace { get; set; }
        public ApplicationUser User { get; set; }
    }
}
