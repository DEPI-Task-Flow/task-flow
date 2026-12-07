using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Boards
{
    public class CreateTaskVM
    {
        public int ProjectId { get; set; }

        [Required]
        public int BoardColumnId { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; }

        [MaxLength(2000)]
        public string Description { get; set; }

        [Required, MaxLength(20)]
        public string Priority { get; set; } = "Medium";

        public string AssigneeUserId { get; set; }

        [DataType(DataType.Date)]
        public DateTime? StartDate { get; set; }

        [DataType(DataType.Date)]
        public DateTime? DueDate { get; set; }

        public string Tags { get; set; }
    }
}