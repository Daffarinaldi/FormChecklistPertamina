using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class LinkFormsToTechnicianSpecialties : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AllowedFormIds",
                table: "Users");

            migrationBuilder.AddColumn<string>(
                name: "BagianTeknisi",
                table: "ChecklistForms",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BagianTeknisi",
                table: "ChecklistForms");

            migrationBuilder.AddColumn<string>(
                name: "AllowedFormIds",
                table: "Users",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
