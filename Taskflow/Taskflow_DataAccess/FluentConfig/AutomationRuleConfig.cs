using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Taskflow_Model.Models.Projects;

namespace Taskflow_DataAccess.FluentConfig
{
    public class AutomationRuleConfig : IEntityTypeConfiguration<AutomationRule>
    {
        public void Configure(EntityTypeBuilder<AutomationRule> modelBuilder)
        {
            modelBuilder
                .HasOne(a => a.Project)
                .WithMany(p => p.AutomationRules)
                .HasForeignKey(a => a.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder
                .HasOne(a => a.CreatedBy)
                .WithMany()
                .HasForeignKey(a => a.CreatedById)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}