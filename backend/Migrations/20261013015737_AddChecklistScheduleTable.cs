using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddChecklistScheduleTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ChecklistSchedules",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FormId = table.Column<int>(type: "int", nullable: false),
                    Bulan = table.Column<int>(type: "int", nullable: false),
                    Tahun = table.Column<int>(type: "int", nullable: false),
                    Deadline = table.Column<DateTime>(type: "datetime2", nullable: false),
                    BagianTeknisi = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    TargetTeknisiId = table.Column<int>(type: "int", nullable: true),
                    Catatan = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedBy = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChecklistSchedules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ChecklistSchedules_ChecklistForms_FormId",
                        column: x => x.FormId,
                        principalTable: "ChecklistForms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ChecklistSchedules_Users_CreatedBy",
                        column: x => x.CreatedBy,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ChecklistSchedules_Users_TargetTeknisiId",
                        column: x => x.TargetTeknisiId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistSchedules_CreatedBy",
                table: "ChecklistSchedules",
                column: "CreatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistSchedules_FormId",
                table: "ChecklistSchedules",
                column: "FormId");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistSchedules_TargetTeknisiId",
                table: "ChecklistSchedules",
                column: "TargetTeknisiId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ChecklistSchedules");
        }
    }
}
