using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Tasks
{
    public class TaskAssignment
    {
        public int TaskItemId { get; set; }

        [Required]
        public string UserId { get; set; }

        [Required]
        public string AssignedById { get; set; }

        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public TaskItem TaskItem { get; set; }
        public ApplicationUser User { get; set; }
        public ApplicationUser AssignedBy { get; set; }
    }
}
