using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_DataAccess.Repository.IRepository
{
    public interface IUnitOfWork
    {
        // Workspaces
        IRepository<ApplicationUser> Users { get; }
        IRepository<Workspace> Workspaces { get; }
        IRepository<WorkspaceMember> WorkspaceMembers { get; }
        IRepository<Team> Teams { get; }
        IRepository<TeamMember> TeamMembers { get; }

        // Projects
        IRepository<Project> Projects { get; }
        IRepository<Board> Boards { get; }
        IRepository<BoardColumn> BoardColumns { get; }
        IRepository<Swimlane> Swimlanes { get; }
        IRepository<Label> Labels { get; }
        IRepository<AutomationRule> AutomationRules { get; }

        // Tasks
        IRepository<TaskItem> TaskItems { get; }
        IRepository<TaskAssignment> TaskAssignments { get; }
        IRepository<Subtask> Subtasks { get; }
        IRepository<TaskLabel> TaskLabels { get; }
        IRepository<TaskDependency> TaskDependencies { get; }
        IRepository<TimeLog> TimeLogs { get; }

        // Collaboration
        IRepository<TaskComment> TaskComments { get; }
        IRepository<TaskAttachment> TaskAttachments { get; }
        IRepository<Notification> Notifications { get; }
        IRepository<ActivityLog> ActivityLogs { get; }

        Task<int> SaveAsync();

        Task ExecuteInTransactionAsync(Func<Task> operation);
    }
}