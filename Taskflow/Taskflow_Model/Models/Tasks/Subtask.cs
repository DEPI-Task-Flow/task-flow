using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Tasks
{
    public class Subtask
    {
        public int Id { get; set; }

        public int TaskItemId { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; }

        public bool IsCompleted { get; set; } = false;

        public int PositionOrder { get; set; }

        public DateTime? CompletedAt { get; set; }

        public string CompletedById { get; set; }

        public TaskItem TaskItem { get; set; }
        public ApplicationUser CompletedBy { get; set; }
    }
}
