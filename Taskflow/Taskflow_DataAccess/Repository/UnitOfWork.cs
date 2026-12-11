using Microsoft.EntityFrameworkCore;
using Taskflow_DataAccess.Data;
using Taskflow_DataAccess.Repository.IRepository;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Tasks;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_DataAccess.Repository
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _db;

        public IRepository<ApplicationUser> Users { get; private set; }
        public IRepository<Workspace> Workspaces { get; private set; }
        public IRepository<WorkspaceMember> WorkspaceMembers { get; private set; }
        public IRepository<Team> Teams { get; private set; }
        public IRepository<TeamMember> TeamMembers { get; private set; }

        public IRepository<Project> Projects { get; private set; }
        public IRepository<Board> Boards { get; private set; }
        public IRepository<BoardColumn> BoardColumns { get; private set; }
        public IRepository<Swimlane> Swimlanes { get; private set; }
        public IRepository<Label> Labels { get; private set; }
        public IRepository<AutomationRule> AutomationRules { get; private set; }

        public IRepository<TaskItem> TaskItems { get; private set; }
        public IRepository<TaskAssignment> TaskAssignments { get; private set; }
        public IRepository<Subtask> Subtasks { get; private set; }
        public IRepository<TaskLabel> TaskLabels { get; private set; }
        public IRepository<TaskDependency> TaskDependencies { get; private set; }
        public IRepository<TimeLog> TimeLogs { get; private set; }

        public IRepository<TaskComment> TaskComments { get; private set; }
        public IRepository<TaskAttachment> TaskAttachments { get; private set; }
        public IRepository<Notification> Notifications { get; private set; }
        public IRepository<ActivityLog> ActivityLogs { get; private set; }

        public UnitOfWork(ApplicationDbContext db)
        {
            _db = db;

            Users = new Repository<ApplicationUser>(_db);
            Workspaces = new Repository<Workspace>(_db);
            WorkspaceMembers = new Repository<WorkspaceMember>(_db);
            Teams = new Repository<Team>(_db);
            TeamMembers = new Repository<TeamMember>(_db);

            Projects = new Repository<Project>(_db);
            Boards = new Repository<Board>(_db);
            BoardColumns = new Repository<BoardColumn>(_db);
            Swimlanes = new Repository<Swimlane>(_db);
            Labels = new Repository<Label>(_db);
            AutomationRules = new Repository<AutomationRule>(_db);

            TaskItems = new Repository<TaskItem>(_db);
            TaskAssignments = new Repository<TaskAssignment>(_db);
            Subtasks = new Repository<Subtask>(_db);
            TaskLabels = new Repository<TaskLabel>(_db);
            TaskDependencies = new Repository<TaskDependency>(_db);
            TimeLogs = new Repository<TimeLog>(_db);

            TaskComments = new Repository<TaskComment>(_db);
            TaskAttachments = new Repository<TaskAttachment>(_db);
            Notifications = new Repository<Notification>(_db);
            ActivityLogs = new Repository<ActivityLog>(_db);
        }

        public async Task<int> SaveAsync()
        {
            return await _db.SaveChangesAsync();
        }

        public async Task ExecuteInTransactionAsync(Func<Task> operation)
        {
            var strategy = _db.Database.CreateExecutionStrategy();
            await strategy.ExecuteAsync(async () =>
            {
                await using var transaction = await _db.Database.BeginTransactionAsync();
                await operation();
                await transaction.CommitAsync();
            });
        }
    }
}