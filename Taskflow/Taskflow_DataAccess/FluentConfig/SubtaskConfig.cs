using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Taskflow_Model.Models.Tasks;

namespace Taskflow_DataAccess.FluentConfig
{
    public class SubtaskConfig : IEntityTypeConfiguration<Subtask>
    {
        public void Configure(EntityTypeBuilder<Subtask> modelBuilder)
        {
            modelBuilder
                .HasOne(s => s.TaskItem)
                .WithMany(t => t.Subtasks)
                .HasForeignKey(s => s.TaskItemId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .HasOne(s => s.CompletedBy)
                .WithMany()
                .HasForeignKey(s => s.CompletedById)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}