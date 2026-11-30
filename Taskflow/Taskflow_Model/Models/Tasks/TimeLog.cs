using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Tasks
{
    public class TimeLog
    {
        public int Id { get; set; }

        public int TaskItemId { get; set; }

        [Required]
        public string UserId { get; set; }

        public DateTime StartTime { get; set; }

        public DateTime? EndTime { get; set; }

        public int DurationMinutes { get; set; }

        public bool IsTimerRunning { get; set; } = false;

        [MaxLength(500)]
        public string Notes { get; set; }

        public DateTime LoggedAt { get; set; } = DateTime.UtcNow;

        public TaskItem TaskItem { get; set; }
        public ApplicationUser User { get; set; }
    }
}
