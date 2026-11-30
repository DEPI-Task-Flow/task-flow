using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Collaboration;

namespace Taskflow_Model.Models.Projects
{
    public class Project
    {
        public int Id { get; set; }

        public int WorkspaceId { get; set; }

        [Required, MaxLength(150)]
        public string Name { get; set; }

        [Required, MaxLength(20)]
        public string KeyPrefix { get; set; }

        [MaxLength(1000)]
        public string Description { get; set; }

        [MaxLength(50)]
        public string TemplateType { get; set; } = "Kanban";

        [Required, MaxLength(30)]
        public string Status { get; set; } = "Active";

        public bool IsArchived { get; set; } = false;

        public DateTime? StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        [Required]
        public string CreatedById { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Workspace Workspace { get; set; }
        public ApplicationUser CreatedBy { get; set; }
        public ICollection<Board> Boards { get; set; } = new List<Board>();
        public ICollection<Label> Labels { get; set; } = new List<Label>();
        public ICollection<AutomationRule> AutomationRules { get; set; } = new List<AutomationRule>();
         public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
        public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
        //public ICollection<ActivityLog> ActivityLogs { get; set; } = new List<ActivityLog>();
    }
}
