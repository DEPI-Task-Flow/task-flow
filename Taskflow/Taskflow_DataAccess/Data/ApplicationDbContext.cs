using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using Taskflow_Model.Models.Workspaces;

namespace Taskflow_DataAccess.Data
{
    public class ApplicationDbContext : DbContext
    {

        public DbSet<ApplicationUser> ApplicationUsers { get; set; }
        public DbSet<Workspace> workspaces { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            optionsBuilder.UseSqlServer("Server=(LocalDb)\\MSSQLLocalDB;Database=Taskflow;TrustServerCertificate=True;Trusted_Connection=True;");
        }
    }
}
