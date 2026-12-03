using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Text;
using Taskflow_Model.Models.Projects;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_DataAccess.FluentConfig
{
    public class SwimlaneConfig : IEntityTypeConfiguration<Swimlane>
    {
        public void Configure(EntityTypeBuilder<Swimlane> modelBuilder)
        {
            modelBuilder
                .HasOne(s => s.Board)
                .WithMany(b => b.Swimlanes)
                .HasForeignKey(s => s.BoardId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }

}
