using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddTechnicianSpecialties : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TechnicianSpecialties",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechnicianSpecialties", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TechnicianSpecialties_Name",
                table: "TechnicianSpecialties",
                column: "Name",
                unique: true);

            migrationBuilder.InsertData(
                table: "TechnicianSpecialties",
                columns: new[] { "Name" },
                values: new object[,]
                {
                    { "Teknisi Proses" },
                    { "Mekanikal" },
                    { "Instrumen dan Kontrol" },
                    { "Elektrikal" },
                    { "Inspeksi" },
                    { "Laboratorium" },
                    { "HSSE" },
                    { "Utility" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TechnicianSpecialties");
        }
    }
}
