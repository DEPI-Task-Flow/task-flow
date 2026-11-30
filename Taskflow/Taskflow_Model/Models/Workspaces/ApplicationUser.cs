using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;
using System;
using System.Collections.Generic;
using System.Text;

namespace Taskflow_Model.Models.Workspaces
{
    public class ApplicationUser : IdentityUser
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; }
        [MaxLength(500)]
        public string AvatarUrl { get; set; }
        public bool EmailNotificationsEnabled { get; set; } = true;
        [MaxLength(20)]
        public string DigestFrequency { get; set; } = "Daily";
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public ICollection<Workspace> OwnedWorkspaces { get; set; } = new List<Workspace>();
        public ICollection<WorkspaceMember> WorkspaceMemberships { get; set; } = new List<WorkspaceMember>();
        public ICollection<TeamMember> TeamMemberships { get; set; } = new List<TeamMember>();
    }
}
