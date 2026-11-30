using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;
using Taskflow_Model.Models.Collaboration;

namespace Taskflow_Model.Models.Tasks
{
    public class TaskItem
    {
        public int Id { get; set; }

        public int ProjectId { get; set; }

        public int BoardColumnId { get; set; }

        public int? SwimlaneId { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; }

        [MaxLength(4000)]
        public string Description { get; set; }

        [Required, MaxLength(20)]
        public string Priority { get; set; } = "Medium";

        [Required, MaxLength(30)]
        public string Status { get; set; } = "To Do";

        public DateTime? StartDate { get; set; }

        public DateTime? DueDate { get; set; }

        public decimal? EstimatedHours { get; set; }

        public decimal? ActualHours { get; set; }

        public int PositionOrder { get; set; }

        public bool IsMilestone { get; set; } = false;

        public bool IsTemplate { get; set; } = false;

        public bool IsArchived { get; set; } = false;

        [Timestamp]
        public byte[] ConcurrencyToken { get; set; }

        [Required]
        public string CreatedById { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Project Project { get; set; }
        public BoardColumn BoardColumn { get; set; }
        public Swimlane Swimlane { get; set; }
        public ApplicationUser CreatedBy { get; set; }

        public ICollection<TaskAssignment> Assignments { get; set; } = new List<TaskAssignment>();
        public ICollection<Subtask> Subtasks { get; set; } = new List<Subtask>();
        public ICollection<TaskLabel> TaskLabels { get; set; } = new List<TaskLabel>();
        public ICollection<TaskDependency> PredecessorDependencies { get; set; } = new List<TaskDependency>();
        public ICollection<TaskDependency> SuccessorDependencies { get; set; } = new List<TaskDependency>();
        public ICollection<TimeLog> TimeLogs { get; set; } = new List<TimeLog>();

         public ICollection<TaskComment> Comments { get; set; } = new List<TaskComment>();
        // public ICollection<TaskAttachment> Attachments { get; set; } = new List<TaskAttachment>();
        // public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
        // public ICollection<ActivityLog> ActivityLogs { get; set; } = new List<ActivityLog>();
    }
}
