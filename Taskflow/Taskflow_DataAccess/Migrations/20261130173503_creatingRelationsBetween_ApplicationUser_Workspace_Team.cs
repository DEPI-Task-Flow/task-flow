using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Taskflow_DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class creatingRelationsBetween_ApplicationUser_Workspace_Team : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Workspaces_ApplicationUsers_OwnerId",
                table: "Workspaces");

            migrationBuilder.AddForeignKey(
                name: "FK_Workspaces_ApplicationUsers_OwnerId",
                table: "Workspaces",
                column: "OwnerId",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Workspaces_ApplicationUsers_OwnerId",
                table: "Workspaces");

            migrationBuilder.AddForeignKey(
                name: "FK_Workspaces_ApplicationUsers_OwnerId",
                table: "Workspaces",
                column: "OwnerId",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
