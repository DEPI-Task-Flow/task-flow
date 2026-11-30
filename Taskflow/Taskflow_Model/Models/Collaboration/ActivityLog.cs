using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Collaboration
{
    public class ActivityLog
    {
        public long Id { get; set; }

        public int WorkspaceId { get; set; }

        public int? ProjectId { get; set; }

        public int? TaskItemId { get; set; }

        [Required]
        public string ActorUserId { get; set; }

        [Required, MaxLength(50)]
        public string ActionType { get; set; } 

        [Required, MaxLength(100)]
        public string EntityName { get; set; } 

        [Required, MaxLength(50)]
        public string EntityId { get; set; }

        public string OldValuesJson { get; set; }

        public string NewValuesJson { get; set; }

        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        public Workspace Workspace { get; set; }
        public Project Project { get; set; }
        public TaskItem TaskItem { get; set; }
        public ApplicationUser ActorUser { get; set; }
    }
}
