using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Teams
{
    public class CreateTeamVM
    {
        public int WorkspaceId { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(500)]
        public string Description { get; set; }
    }
}