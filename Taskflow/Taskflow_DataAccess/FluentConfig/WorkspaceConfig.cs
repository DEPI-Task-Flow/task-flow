using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_DataAccess.FluentConfig
{
    public class WorkspaceConfig : IEntityTypeConfiguration<Team>
    {
        public void Configure(EntityTypeBuilder<Team> modelBuilder)
        {
            modelBuilder
                .HasOne(t => t.Workspace)
                .WithMany(w => w.Teams)
                .HasForeignKey(t => t.WorkspaceId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
