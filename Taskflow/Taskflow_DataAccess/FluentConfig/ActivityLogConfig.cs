using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Taskflow_Model.Models.Collaboration;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_DataAccess.FluentConfig
{
    public class ActivityLogConfig : IEntityTypeConfiguration<ActivityLog>
    {
        public void Configure(EntityTypeBuilder<ActivityLog> modelBuilder)
        {
            modelBuilder
                .HasOne(al => al.Workspace)
                .WithMany(w => w.ActivityLogs)
                .HasForeignKey(al => al.WorkspaceId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .HasOne(al => al.Project)
                .WithMany(p => p.ActivityLogs)
                .HasForeignKey(al => al.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder
                .HasOne(al => al.TaskItem)
                .WithMany(t => t.ActivityLogs)
                .HasForeignKey(al => al.TaskItemId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder
                .HasOne(al => al.ActorUser)
                .WithMany()
                .HasForeignKey(al => al.ActorUserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}