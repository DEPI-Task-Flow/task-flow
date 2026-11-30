using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Taskflow_Model.Models.Workspaces
{
    public class TeamMember
    {
        public int TeamId { get; set; }

        [Required]
        public string UserId { get; set; }

        [Required, MaxLength(50)]
        public string Role { get; set; } = "Member";

        public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
        public Team Team { get; set; }
        public ApplicationUser User { get; set; }
    }
}
