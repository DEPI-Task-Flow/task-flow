using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Collaboration;

namespace Taskflow_Model.Models.Workspaces
{
    public class Workspace
    {
        public int Id { get; set; }
        [Required, MaxLength(100)]
        public string Name { get; set; }
        [MaxLength(500)]
        public string Description { get; set; }
        [Required]
        public string OwnerId { get; set; }
        [Required, MaxLength(50)]
        public string SubscriptionPlan { get; set; } = "Free";
        [Required, MaxLength(50)]
        public string BillingStatus { get; set; } = "Active";
        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public ApplicationUser Owner { get; set; }
        public ICollection<WorkspaceMember> Members { get; set; } = new List<WorkspaceMember>();
        public ICollection<Team> Teams { get; set; } = new List<Team>();
        public ICollection<Project> Projects { get; set; } = new List<Project>();
        public ICollection<ActivityLog> ActivityLogs { get; set; } = new List<ActivityLog>();
    }
}
