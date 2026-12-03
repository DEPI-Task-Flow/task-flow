using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Taskflow_Model.Models.Tasks;

namespace Taskflow_DataAccess.FluentConfig
{
    public class TaskDependencyConfig : IEntityTypeConfiguration<TaskDependency>
    {
        public void Configure(EntityTypeBuilder<TaskDependency> modelBuilder)
        {
            modelBuilder
                .HasIndex(td => new { td.PredecessorTaskId, td.SuccessorTaskId })
                .IsUnique();

            modelBuilder
                .HasOne(td => td.PredecessorTask)
                .WithMany(t => t.SuccessorDependencies)
                .HasForeignKey(td => td.PredecessorTaskId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder
                .HasOne(td => td.SuccessorTask)
                .WithMany(t => t.PredecessorDependencies)
                .HasForeignKey(td => td.SuccessorTaskId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}