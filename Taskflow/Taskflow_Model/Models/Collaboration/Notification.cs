using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Collaboration
{
    public class Notification
    {
        public int Id { get; set; }

        [Required]
        public string RecipientUserId { get; set; }

        public string ActorUserId { get; set; } 

        public int? TaskItemId { get; set; }

        public int? ProjectId { get; set; }

        [Required, MaxLength(50)]
        public string Type { get; set; } 

        [Required, MaxLength(200)]
        public string Title { get; set; }

        [Required, MaxLength(1000)]
        public string Message { get; set; }

        public bool IsRead { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ApplicationUser RecipientUser { get; set; }
        public ApplicationUser ActorUser { get; set; }
        public TaskItem TaskItem { get; set; }
        public Project Project { get; set; }
    }
}
