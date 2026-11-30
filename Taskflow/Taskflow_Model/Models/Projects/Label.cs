using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Taskflow_Model.Models.Tasks;

namespace Taskflow_Model.Models.Projects
{
    public class Label
    {
        public int Id { get; set; }

        public int ProjectId { get; set; }

        [Required, MaxLength(50)]
        public string Name { get; set; }

        [Required, MaxLength(20)]
        public string ColorHex { get; set; }

        public Project Project { get; set; }
        //public ICollection<TaskLabel> TaskLabels { get; set; } = new List<TaskLabel>();
    }
}
