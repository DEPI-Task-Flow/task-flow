using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Projects
{
    public class AutomationRule
    {
        public int Id { get; set; }

        public int ProjectId { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; }

        [Required, MaxLength(50)]
        public string TriggerType { get; set; }

        public string ConditionJson { get; set; }

        [Required, MaxLength(50)]
        public string ActionType { get; set; }

        public string ActionPayloadJson { get; set; }

        [MaxLength(500)]
        public string WebhookUrl { get; set; }

        public bool IsActive { get; set; } = true;

        [Required]
        public string CreatedById { get; set; }

        public Project Project { get; set; }
        public ApplicationUser CreatedBy { get; set; }
    }
}
