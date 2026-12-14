using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddRoutineDailySchedules : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "HariRutin",
                table: "ChecklistSchedules",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "TanggalKhusus",
                table: "ChecklistSchedules",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TipeJadwal",
                table: "ChecklistSchedules",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "HariRutin",
                table: "ChecklistSchedules");

            migrationBuilder.DropColumn(
                name: "TanggalKhusus",
                table: "ChecklistSchedules");

            migrationBuilder.DropColumn(
                name: "TipeJadwal",
                table: "ChecklistSchedules");
        }
    }
}
