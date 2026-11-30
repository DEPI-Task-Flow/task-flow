using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Taskflow_Model.Models.Tasks
{
    public class TaskDependency
    {
        public int Id { get; set; }

        public int PredecessorTaskId { get; set; }

        public int SuccessorTaskId { get; set; }

        [Required, MaxLength(30)]
        public string DependencyType { get; set; } = "FinishToStart";

        public int LagDays { get; set; } = 0;

        public TaskItem PredecessorTask { get; set; }
        public TaskItem SuccessorTask { get; set; }
    }
}
