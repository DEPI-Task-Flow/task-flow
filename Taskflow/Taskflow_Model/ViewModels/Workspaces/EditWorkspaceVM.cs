using System.ComponentModel.DataAnnotations;

namespace Taskflow_Model.ViewModels.Workspaces
{
    public class EditWorkspaceVM
    {
        public int Id { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(500)]
        public string Description { get; set; }
    }
}