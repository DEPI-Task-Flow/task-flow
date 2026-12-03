using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Taskflow_Model.Models.Tasks;

namespace Taskflow_DataAccess.FluentConfig
{
    public class TaskItemConfig : IEntityTypeConfiguration<TaskItem>
    {
        public void Configure(EntityTypeBuilder<TaskItem> modelBuilder)
        {
            modelBuilder
                .Property(t => t.EstimatedHours)
                .HasPrecision(10, 2);

            modelBuilder
                .Property(t => t.ActualHours)
                .HasPrecision(10, 2);

            modelBuilder
                .HasOne(t => t.Project)
                .WithMany(p => p.Tasks)
                .HasForeignKey(t => t.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .HasOne(t => t.BoardColumn)
                .WithMany(c => c.Tasks)
                .HasForeignKey(t => t.BoardColumnId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder
                .HasOne(t => t.Swimlane)
                .WithMany(s => s.Tasks)
                .HasForeignKey(t => t.SwimlaneId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder
                .HasOne(t => t.CreatedBy)
                .WithMany(u => u.CreatedTasks)
                .HasForeignKey(t => t.CreatedById)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}