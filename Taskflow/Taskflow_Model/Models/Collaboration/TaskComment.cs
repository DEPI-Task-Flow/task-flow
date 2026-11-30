using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Collaboration
{
    public class TaskComment
    {
        public int Id { get; set; }

        public int TaskItemId { get; set; }

        [Required]
        public string AuthorId { get; set; }

        public int? ParentCommentId { get; set; }

        [Required, MaxLength(4000)]
        public string Content { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public TaskItem TaskItem { get; set; }
        public ApplicationUser Author { get; set; }
        public TaskComment ParentComment { get; set; }
        public ICollection<TaskComment> Replies { get; set; } = new List<TaskComment>();
    }
}
