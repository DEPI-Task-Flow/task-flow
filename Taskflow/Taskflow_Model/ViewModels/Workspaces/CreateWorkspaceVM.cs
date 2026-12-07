using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Workspaces
{
    public class CreateWorkspaceVM
    {
        [Required, MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(500)]
        public string Description { get; set; }
    }
}