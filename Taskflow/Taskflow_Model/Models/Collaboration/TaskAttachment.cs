using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_Model.Models.Collaboration
{
    public class TaskAttachment
    {
        public int Id { get; set; }

        public int TaskItemId { get; set; }

        [Required]
        public string UploadedById { get; set; }

        [Required, MaxLength(255)]
        public string FileName { get; set; }

        [Required, MaxLength(1000)]
        public string FilePathUrl { get; set; }

        [Required, MaxLength(100)]
        public string ContentType { get; set; }

        public long FileSizeBytes { get; set; }

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

        public TaskItem TaskItem { get; set; }
        public ApplicationUser UploadedBy { get; set; }
    }
}
