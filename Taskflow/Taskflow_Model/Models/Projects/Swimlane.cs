using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Tasks;


namespace Taskflow_Model.Models.Projects
{
    public class Swimlane
    {
        public int Id { get; set; }

        public int BoardId { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; }

        public int PositionOrder { get; set; }

        public Board Board { get; set; }
        public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
    }
}
