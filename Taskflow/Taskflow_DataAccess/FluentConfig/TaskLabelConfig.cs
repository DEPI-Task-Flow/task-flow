using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Taskflow_Model.Models.Tasks;

namespace Taskflow_DataAccess.FluentConfig
{
    public class TaskLabelConfig : IEntityTypeConfiguration<TaskLabel>
    {
        public void Configure(EntityTypeBuilder<TaskLabel> modelBuilder)
        {
            modelBuilder
                .HasKey(tl => new { tl.TaskItemId, tl.LabelId });

            modelBuilder
                .HasOne(tl => tl.TaskItem)
                .WithMany(t => t.TaskLabels)
                .HasForeignKey(tl => tl.TaskItemId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .HasOne(tl => tl.Label)
                .WithMany(l => l.TaskLabels)
                .HasForeignKey(tl => tl.LabelId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}