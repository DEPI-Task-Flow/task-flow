using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace Taskflow_Model.Models.Projects
{
    public class Board
    {
        public int Id { get; set; }

        public int ProjectId { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(500)]
        public string Description { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Project Project { get; set; }
        public ICollection<BoardColumn> Columns { get; set; } = new List<BoardColumn>();
        public ICollection<Swimlane> Swimlanes { get; set; } = new List<Swimlane>();
    }
}
