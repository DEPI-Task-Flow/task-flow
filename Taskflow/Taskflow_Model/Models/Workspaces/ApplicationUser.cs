using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Collaboration;


namespace Taskflow_Model.Models.Workspaces
{
    public class ApplicationUser : IdentityUser
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; }
        [MaxLength(500)]
        public string AvatarUrl { get; set; }
        public bool DarkModeEnabled { get; set; } = false;
        public bool EmailNotificationsEnabled { get; set; } = true;
        [MaxLength(20)]
        public string DigestFrequency { get; set; } = "Daily";
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public ICollection<Workspace> OwnedWorkspaces { get; set; } = new List<Workspace>();
        public ICollection<WorkspaceMember> WorkspaceMemberships { get; set; } = new List<WorkspaceMember>();
        public ICollection<TeamMember> TeamMemberships { get; set; } = new List<TeamMember>();
        public ICollection<Project> CreatedProjects { get; set; } = new List<Project>();
        public ICollection<TaskItem> CreatedTasks { get; set; } = new List<TaskItem>();
        public ICollection<TaskAssignment> TaskAssignments { get; set; } = new List<TaskAssignment>();
        public ICollection<TaskComment> Comments { get; set; } = new List<TaskComment>();
        public ICollection<Notification> ReceivedNotifications { get; set; } = new List<Notification>();
    }
}
