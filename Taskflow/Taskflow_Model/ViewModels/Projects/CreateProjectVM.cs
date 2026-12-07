using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Projects
{
    public class CreateProjectVM
    {
        public int WorkspaceId { get; set; }

        [Required, MaxLength(150)]
        public string Name { get; set; }

        [Required, MaxLength(20)]
        [RegularExpression(@"^[A-Za-z0-9\-]+$", ErrorMessage = "Key prefix can only contain letters, numbers, and hyphens.")]
        public string KeyPrefix { get; set; }

        [MaxLength(1000)]
        public string Description { get; set; }

        [Required, MaxLength(30)]
        public string Status { get; set; } = "Active";

        [MaxLength(50)]
        public string TemplateType { get; set; } = "Kanban";

        [DataType(DataType.Date)]
        public DateTime? StartDate { get; set; }

        [DataType(DataType.Date)]
        public DateTime? EndDate { get; set; }
    }
}