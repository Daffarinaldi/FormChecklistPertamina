using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddSubmissionAndResponseModels : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ChecklistForms_Users_CreatorId",
                table: "ChecklistForms");

            migrationBuilder.DropIndex(
                name: "IX_ChecklistForms_CreatorId",
                table: "ChecklistForms");

            migrationBuilder.DropColumn(
                name: "CreatorId",
                table: "ChecklistForms");

            migrationBuilder.CreateTable(
                name: "ChecklistSubmissions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FormId = table.Column<int>(type: "int", nullable: false),
                    TeknisiId = table.Column<int>(type: "int", nullable: false),
                    PekerjaId = table.Column<int>(type: "int", nullable: true),
                    TanggalPengisian = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CatatanTeknisi = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CatatanPekerja = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SubmittedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ReviewedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChecklistSubmissions", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ChecklistSubmissions_ChecklistForms_FormId",
                        column: x => x.FormId,
                        principalTable: "ChecklistForms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ChecklistSubmissions_Users_PekerjaId",
                        column: x => x.PekerjaId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ChecklistSubmissions_Users_TeknisiId",
                        column: x => x.TeknisiId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "ChecklistResponses",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SubmissionId = table.Column<int>(type: "int", nullable: false),
                    ChecklistItemId = table.Column<int>(type: "int", nullable: false),
                    Hasil = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Catatan = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ChecklistResponses", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ChecklistResponses_ChecklistItems_ChecklistItemId",
                        column: x => x.ChecklistItemId,
                        principalTable: "ChecklistItems",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_ChecklistResponses_ChecklistSubmissions_SubmissionId",
                        column: x => x.SubmissionId,
                        principalTable: "ChecklistSubmissions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistForms_CreatedBy",
                table: "ChecklistForms",
                column: "CreatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistResponses_ChecklistItemId",
                table: "ChecklistResponses",
                column: "ChecklistItemId");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistResponses_SubmissionId",
                table: "ChecklistResponses",
                column: "SubmissionId");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistSubmissions_FormId",
                table: "ChecklistSubmissions",
                column: "FormId");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistSubmissions_PekerjaId",
                table: "ChecklistSubmissions",
                column: "PekerjaId");

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistSubmissions_TeknisiId",
                table: "ChecklistSubmissions",
                column: "TeknisiId");

            migrationBuilder.AddForeignKey(
                name: "FK_ChecklistForms_Users_CreatedBy",
                table: "ChecklistForms",
                column: "CreatedBy",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ChecklistForms_Users_CreatedBy",
                table: "ChecklistForms");

            migrationBuilder.DropTable(
                name: "ChecklistResponses");

            migrationBuilder.DropTable(
                name: "ChecklistSubmissions");

            migrationBuilder.DropIndex(
                name: "IX_ChecklistForms_CreatedBy",
                table: "ChecklistForms");

            migrationBuilder.AddColumn<int>(
                name: "CreatorId",
                table: "ChecklistForms",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ChecklistForms_CreatorId",
                table: "ChecklistForms",
                column: "CreatorId");

            migrationBuilder.AddForeignKey(
                name: "FK_ChecklistForms_Users_CreatorId",
                table: "ChecklistForms",
                column: "CreatorId",
                principalTable: "Users",
                principalColumn: "Id");
        }
    }
}
