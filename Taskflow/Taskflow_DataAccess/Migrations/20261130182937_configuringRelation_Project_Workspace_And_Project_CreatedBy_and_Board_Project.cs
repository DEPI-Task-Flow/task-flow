using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Taskflow_DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class configuringRelation_Project_Workspace_And_Project_CreatedBy_and_Board_Project : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Projects_ApplicationUsers_CreatedById",
                table: "Projects");

            migrationBuilder.CreateIndex(
                name: "IX_Projects_KeyPrefix",
                table: "Projects",
                column: "KeyPrefix",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Projects_ApplicationUsers_CreatedById",
                table: "Projects",
                column: "CreatedById",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Projects_ApplicationUsers_CreatedById",
                table: "Projects");

            migrationBuilder.DropIndex(
                name: "IX_Projects_KeyPrefix",
                table: "Projects");

            migrationBuilder.AddForeignKey(
                name: "FK_Projects_ApplicationUsers_CreatedById",
                table: "Projects",
                column: "CreatedById",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
