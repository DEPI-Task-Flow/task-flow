using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Taskflow_DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class creatingNotificationsTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TaskAttachment_ApplicationUsers_UploadedById",
                table: "TaskAttachment");

            migrationBuilder.DropForeignKey(
                name: "FK_TaskAttachment_TaskItems_TaskItemId",
                table: "TaskAttachment");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TaskAttachment",
                table: "TaskAttachment");

            migrationBuilder.RenameTable(
                name: "TaskAttachment",
                newName: "TaskAttachments");

            migrationBuilder.RenameIndex(
                name: "IX_TaskAttachment_UploadedById",
                table: "TaskAttachments",
                newName: "IX_TaskAttachments_UploadedById");

            migrationBuilder.RenameIndex(
                name: "IX_TaskAttachment_TaskItemId",
                table: "TaskAttachments",
                newName: "IX_TaskAttachments_TaskItemId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_TaskAttachments",
                table: "TaskAttachments",
                column: "Id");

            migrationBuilder.CreateTable(
                name: "Notifications",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RecipientUserId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    ActorUserId = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    TaskItemId = table.Column<int>(type: "int", nullable: true),
                    ProjectId = table.Column<int>(type: "int", nullable: true),
                    Type = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Message = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    IsRead = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Notifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Notifications_ApplicationUsers_ActorUserId",
                        column: x => x.ActorUserId,
                        principalTable: "ApplicationUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Notifications_ApplicationUsers_RecipientUserId",
                        column: x => x.RecipientUserId,
                        principalTable: "ApplicationUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Notifications_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Notifications_TaskItems_TaskItemId",
                        column: x => x.TaskItemId,
                        principalTable: "TaskItems",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_ActorUserId",
                table: "Notifications",
                column: "ActorUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_ProjectId",
                table: "Notifications",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_RecipientUserId",
                table: "Notifications",
                column: "RecipientUserId");

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_TaskItemId",
                table: "Notifications",
                column: "TaskItemId");

            migrationBuilder.AddForeignKey(
                name: "FK_TaskAttachments_ApplicationUsers_UploadedById",
                table: "TaskAttachments",
                column: "UploadedById",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_TaskAttachments_TaskItems_TaskItemId",
                table: "TaskAttachments",
                column: "TaskItemId",
                principalTable: "TaskItems",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TaskAttachments_ApplicationUsers_UploadedById",
                table: "TaskAttachments");

            migrationBuilder.DropForeignKey(
                name: "FK_TaskAttachments_TaskItems_TaskItemId",
                table: "TaskAttachments");

            migrationBuilder.DropTable(
                name: "Notifications");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TaskAttachments",
                table: "TaskAttachments");

            migrationBuilder.RenameTable(
                name: "TaskAttachments",
                newName: "TaskAttachment");

            migrationBuilder.RenameIndex(
                name: "IX_TaskAttachments_UploadedById",
                table: "TaskAttachment",
                newName: "IX_TaskAttachment_UploadedById");

            migrationBuilder.RenameIndex(
                name: "IX_TaskAttachments_TaskItemId",
                table: "TaskAttachment",
                newName: "IX_TaskAttachment_TaskItemId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_TaskAttachment",
                table: "TaskAttachment",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_TaskAttachment_ApplicationUsers_UploadedById",
                table: "TaskAttachment",
                column: "UploadedById",
                principalTable: "ApplicationUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_TaskAttachment_TaskItems_TaskItemId",
                table: "TaskAttachment",
                column: "TaskItemId",
                principalTable: "TaskItems",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
