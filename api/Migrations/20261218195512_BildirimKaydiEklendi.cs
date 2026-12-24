using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ciftlik.Api.Migrations;

/// <inheritdoc />
public partial class _20261218195512_BildirimKaydiEklendi : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "BildirimKayitlari",
            columns: table => new
            {
                Id = table.Column<int>(type: "INTEGER", nullable: false)
                    .Annotation("Sqlite:Autoincrement", true),
                Tur = table.Column<string>(type: "TEXT", nullable: false),
                KayitId = table.Column<int>(type: "INTEGER", nullable: false),
                SahipId = table.Column<string>(type: "TEXT", nullable: false),
                KalanGunEsigi = table.Column<int>(type: "INTEGER", nullable: false),
                GonderimTarihi = table.Column<DateTime>(type: "TEXT", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_BildirimKayitlari", x => x.Id);
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "BildirimKayitlari");
    }
}
