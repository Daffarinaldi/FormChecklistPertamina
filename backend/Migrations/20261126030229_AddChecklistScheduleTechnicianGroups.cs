using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddChecklistScheduleTechnicianGroups : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ChecklistScheduleTechnicians",
                columns: table => new
                {
                    ChecklistScheduleId = table.Column<int>(type: "int", nullable: false),
                    TechnicianId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChecklistScheduleTechnicians", x => new { x.ChecklistScheduleId, x.TechnicianId });
                    table.ForeignKey(
                        name: "FK_ChecklistScheduleTechnicians_ChecklistSchedules_ChecklistScheduleId",
                        column: x => x.ChecklistScheduleId,
                        principalTable: "ChecklistSchedules",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_ChecklistScheduleTechnicians_Users_TechnicianId",
                        column: x => x.TechnicianId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistScheduleTechnicians_TechnicianId",
                table: "ChecklistScheduleTechnicians",
                column: "TechnicianId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ChecklistScheduleTechnicians");
        }
    }
}
