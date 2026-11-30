using System;
using System.Collections.Generic;
using System.Text;
using Taskflow_Model.Models.Projects;

namespace Taskflow_Model.Models.Tasks
{
    public class TaskLabel
    {
        public int TaskItemId { get; set; }

        public int LabelId { get; set; }

        public TaskItem TaskItem { get; set; }
        public Label Label { get; set; }
    }
}
