using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Tasks
{
    public class EditTaskModalVM
    {
        public int Id { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; }

        [Required]
        public int BoardColumnId { get; set; }

        [Required, MaxLength(20)]
        public string Priority { get; set; } = "Medium";

        public decimal? EstimatedHours { get; set; }

        [DataType(DataType.Date)]
        public DateTime? StartDate { get; set; }

        [DataType(DataType.Date)]
        public DateTime? DueDate { get; set; }
    }
}