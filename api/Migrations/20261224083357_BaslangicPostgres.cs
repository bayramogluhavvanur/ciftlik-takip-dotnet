using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Ciftlik.Api.Migrations;

/// <inheritdoc />
public partial class _20261224083357_BaslangicPostgres : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Araclar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Tur = table.Column<string>(type: "text", nullable: false),
                Marka = table.Column<string>(type: "text", nullable: false),
                ModelAdi = table.Column<string>(type: "text", nullable: false),
                Plaka = table.Column<string>(type: "text", nullable: true),
                KmVeyaSaat = table.Column<int>(type: "integer", nullable: false),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Araclar", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "AspNetRoles",
            columns: table => new
            {
                Id = table.Column<string>(type: "text", nullable: false),
                Name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                NormalizedName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                ConcurrencyStamp = table.Column<string>(type: "text", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetRoles", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "AspNetUsers",
            columns: table => new
            {
                Id = table.Column<string>(type: "text", nullable: false),
                UserName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                NormalizedUserName = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                Email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                NormalizedEmail = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                EmailConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                PasswordHash = table.Column<string>(type: "text", nullable: true),
                SecurityStamp = table.Column<string>(type: "text", nullable: true),
                ConcurrencyStamp = table.Column<string>(type: "text", nullable: true),
                PhoneNumber = table.Column<string>(type: "text", nullable: true),
                PhoneNumberConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                TwoFactorEnabled = table.Column<bool>(type: "boolean", nullable: false),
                LockoutEnd = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                LockoutEnabled = table.Column<bool>(type: "boolean", nullable: false),
                AccessFailedCount = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetUsers", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "BildirimKayitlari",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Tur = table.Column<string>(type: "text", nullable: false),
                KayitId = table.Column<int>(type: "integer", nullable: false),
                SahipId = table.Column<string>(type: "text", nullable: false),
                KalanGunEsigi = table.Column<int>(type: "integer", nullable: false),
                GonderimTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_BildirimKayitlari", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Hayvanlar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                KupeNo = table.Column<string>(type: "text", nullable: true),
                Isim = table.Column<string>(type: "text", nullable: true),
                Cins = table.Column<string>(type: "text", nullable: true),
                Cinsiyet = table.Column<string>(type: "text", nullable: false),
                DogumTarihi = table.Column<DateOnly>(type: "date", nullable: true),
                Durum = table.Column<string>(type: "text", nullable: false),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Hayvanlar", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Tarlalar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Isim = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                Donum = table.Column<decimal>(type: "numeric", nullable: true),
                Notlar = table.Column<string>(type: "text", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Tarlalar", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Bakimlar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                AracId = table.Column<int>(type: "integer", nullable: false),
                BakimTuru = table.Column<string>(type: "text", nullable: false),
                Tarih = table.Column<DateOnly>(type: "date", nullable: false),
                KmVeyaSaat = table.Column<int>(type: "integer", nullable: true),
                SonrakiBakimTarihi = table.Column<DateOnly>(type: "date", nullable: true),
                SonrakiBakimKm = table.Column<int>(type: "integer", nullable: true),
                Fiyat = table.Column<decimal>(type: "numeric", nullable: false),
                Notlar = table.Column<string>(type: "text", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Bakimlar", x => x.Id);
                table.ForeignKey(
                    name: "FK_Bakimlar_Araclar_AracId",
                    column: x => x.AracId,
                    principalTable: "Araclar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Belgeler",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                AracId = table.Column<int>(type: "integer", nullable: false),
                BelgeTuru = table.Column<string>(type: "text", nullable: false),
                BitisTarihi = table.Column<DateOnly>(type: "date", nullable: false),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Belgeler", x => x.Id);
                table.ForeignKey(
                    name: "FK_Belgeler_Araclar_AracId",
                    column: x => x.AracId,
                    principalTable: "Araclar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "AspNetRoleClaims",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                RoleId = table.Column<string>(type: "text", nullable: false),
                ClaimType = table.Column<string>(type: "text", nullable: true),
                ClaimValue = table.Column<string>(type: "text", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetRoleClaims", x => x.Id);
                table.ForeignKey(
                    name: "FK_AspNetRoleClaims_AspNetRoles_RoleId",
                    column: x => x.RoleId,
                    principalTable: "AspNetRoles",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "AspNetUserClaims",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                UserId = table.Column<string>(type: "text", nullable: false),
                ClaimType = table.Column<string>(type: "text", nullable: true),
                ClaimValue = table.Column<string>(type: "text", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetUserClaims", x => x.Id);
                table.ForeignKey(
                    name: "FK_AspNetUserClaims_AspNetUsers_UserId",
                    column: x => x.UserId,
                    principalTable: "AspNetUsers",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "AspNetUserLogins",
            columns: table => new
            {
                LoginProvider = table.Column<string>(type: "text", nullable: false),
                ProviderKey = table.Column<string>(type: "text", nullable: false),
                ProviderDisplayName = table.Column<string>(type: "text", nullable: true),
                UserId = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetUserLogins", x => new { x.LoginProvider, x.ProviderKey });
                table.ForeignKey(
                    name: "FK_AspNetUserLogins_AspNetUsers_UserId",
                    column: x => x.UserId,
                    principalTable: "AspNetUsers",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "AspNetUserRoles",
            columns: table => new
            {
                UserId = table.Column<string>(type: "text", nullable: false),
                RoleId = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetUserRoles", x => new { x.UserId, x.RoleId });
                table.ForeignKey(
                    name: "FK_AspNetUserRoles_AspNetRoles_RoleId",
                    column: x => x.RoleId,
                    principalTable: "AspNetRoles",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_AspNetUserRoles_AspNetUsers_UserId",
                    column: x => x.UserId,
                    principalTable: "AspNetUsers",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "AspNetUserTokens",
            columns: table => new
            {
                UserId = table.Column<string>(type: "text", nullable: false),
                LoginProvider = table.Column<string>(type: "text", nullable: false),
                Name = table.Column<string>(type: "text", nullable: false),
                Value = table.Column<string>(type: "text", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_AspNetUserTokens", x => new { x.UserId, x.LoginProvider, x.Name });
                table.ForeignKey(
                    name: "FK_AspNetUserTokens_AspNetUsers_UserId",
                    column: x => x.UserId,
                    principalTable: "AspNetUsers",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Asilar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                HayvanId = table.Column<int>(type: "integer", nullable: false),
                AsiAdi = table.Column<string>(type: "text", nullable: false),
                Durum = table.Column<string>(type: "text", nullable: false),
                Tarih = table.Column<DateOnly>(type: "date", nullable: false),
                SonrakiAsiTarihi = table.Column<DateOnly>(type: "date", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Asilar", x => x.Id);
                table.ForeignKey(
                    name: "FK_Asilar_Hayvanlar_HayvanId",
                    column: x => x.HayvanId,
                    principalTable: "Hayvanlar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Ilaclar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                HayvanId = table.Column<int>(type: "integer", nullable: true),
                IlacAdi = table.Column<string>(type: "text", nullable: false),
                Tarih = table.Column<DateOnly>(type: "date", nullable: false),
                Fiyat = table.Column<decimal>(type: "numeric", nullable: false),
                Notlar = table.Column<string>(type: "text", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Ilaclar", x => x.Id);
                table.ForeignKey(
                    name: "FK_Ilaclar_Hayvanlar_HayvanId",
                    column: x => x.HayvanId,
                    principalTable: "Hayvanlar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.SetNull);
            });

        migrationBuilder.CreateTable(
            name: "YemKayitlari",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Islem = table.Column<string>(type: "text", nullable: false),
                Tarih = table.Column<DateOnly>(type: "date", nullable: false),
                YemTuru = table.Column<string>(type: "text", nullable: false),
                MiktarKg = table.Column<decimal>(type: "numeric", nullable: false),
                ToplamFiyat = table.Column<decimal>(type: "numeric", nullable: true),
                HayvanId = table.Column<int>(type: "integer", nullable: true),
                Notlar = table.Column<string>(type: "text", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_YemKayitlari", x => x.Id);
                table.ForeignKey(
                    name: "FK_YemKayitlari_Hayvanlar_HayvanId",
                    column: x => x.HayvanId,
                    principalTable: "Hayvanlar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.SetNull);
            });

        migrationBuilder.CreateTable(
            name: "Ekimler",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                TarlaId = table.Column<int>(type: "integer", nullable: false),
                Urun = table.Column<string>(type: "text", nullable: false),
                EkimTarihi = table.Column<DateOnly>(type: "date", nullable: false),
                TahminiBicimTarihi = table.Column<DateOnly>(type: "date", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Ekimler", x => x.Id);
                table.ForeignKey(
                    name: "FK_Ekimler_Tarlalar_TarlaId",
                    column: x => x.TarlaId,
                    principalTable: "Tarlalar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "TarlaIslemleri",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                TarlaId = table.Column<int>(type: "integer", nullable: false),
                IslemTuru = table.Column<string>(type: "text", nullable: false),
                Tarih = table.Column<DateOnly>(type: "date", nullable: false),
                MaddeVeMiktar = table.Column<string>(type: "text", nullable: true),
                Notlar = table.Column<string>(type: "text", nullable: true),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_TarlaIslemleri", x => x.Id);
                table.ForeignKey(
                    name: "FK_TarlaIslemleri_Tarlalar_TarlaId",
                    column: x => x.TarlaId,
                    principalTable: "Tarlalar",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Hasatlar",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                EkimId = table.Column<int>(type: "integer", nullable: false),
                BicimTarihi = table.Column<DateOnly>(type: "date", nullable: false),
                UrunTuru = table.Column<string>(type: "text", nullable: false),
                BalyaSayisi = table.Column<int>(type: "integer", nullable: false),
                SahipId = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Hasatlar", x => x.Id);
                table.ForeignKey(
                    name: "FK_Hasatlar_Ekimler_EkimId",
                    column: x => x.EkimId,
                    principalTable: "Ekimler",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Araclar_SahipId",
            table: "Araclar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_Asilar_HayvanId",
            table: "Asilar",
            column: "HayvanId");

        migrationBuilder.CreateIndex(
            name: "IX_Asilar_SahipId",
            table: "Asilar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_AspNetRoleClaims_RoleId",
            table: "AspNetRoleClaims",
            column: "RoleId");

        migrationBuilder.CreateIndex(
            name: "RoleNameIndex",
            table: "AspNetRoles",
            column: "NormalizedName",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_AspNetUserClaims_UserId",
            table: "AspNetUserClaims",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_AspNetUserLogins_UserId",
            table: "AspNetUserLogins",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_AspNetUserRoles_RoleId",
            table: "AspNetUserRoles",
            column: "RoleId");

        migrationBuilder.CreateIndex(
            name: "EmailIndex",
            table: "AspNetUsers",
            column: "NormalizedEmail");

        migrationBuilder.CreateIndex(
            name: "UserNameIndex",
            table: "AspNetUsers",
            column: "NormalizedUserName",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Bakimlar_AracId",
            table: "Bakimlar",
            column: "AracId");

        migrationBuilder.CreateIndex(
            name: "IX_Bakimlar_SahipId",
            table: "Bakimlar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_Belgeler_AracId",
            table: "Belgeler",
            column: "AracId");

        migrationBuilder.CreateIndex(
            name: "IX_Belgeler_SahipId",
            table: "Belgeler",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_Ekimler_SahipId",
            table: "Ekimler",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_Ekimler_TarlaId",
            table: "Ekimler",
            column: "TarlaId");

        migrationBuilder.CreateIndex(
            name: "IX_Hasatlar_EkimId",
            table: "Hasatlar",
            column: "EkimId");

        migrationBuilder.CreateIndex(
            name: "IX_Hasatlar_SahipId",
            table: "Hasatlar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_Hayvanlar_SahipId",
            table: "Hayvanlar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_Ilaclar_HayvanId",
            table: "Ilaclar",
            column: "HayvanId");

        migrationBuilder.CreateIndex(
            name: "IX_Ilaclar_SahipId",
            table: "Ilaclar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_TarlaIslemleri_SahipId",
            table: "TarlaIslemleri",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_TarlaIslemleri_TarlaId",
            table: "TarlaIslemleri",
            column: "TarlaId");

        migrationBuilder.CreateIndex(
            name: "IX_Tarlalar_SahipId",
            table: "Tarlalar",
            column: "SahipId");

        migrationBuilder.CreateIndex(
            name: "IX_YemKayitlari_HayvanId",
            table: "YemKayitlari",
            column: "HayvanId");

        migrationBuilder.CreateIndex(
            name: "IX_YemKayitlari_SahipId",
            table: "YemKayitlari",
            column: "SahipId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Asilar");

        migrationBuilder.DropTable(
            name: "AspNetRoleClaims");

        migrationBuilder.DropTable(
            name: "AspNetUserClaims");

        migrationBuilder.DropTable(
            name: "AspNetUserLogins");

        migrationBuilder.DropTable(
            name: "AspNetUserRoles");

        migrationBuilder.DropTable(
            name: "AspNetUserTokens");

        migrationBuilder.DropTable(
            name: "Bakimlar");

        migrationBuilder.DropTable(
            name: "Belgeler");

        migrationBuilder.DropTable(
            name: "BildirimKayitlari");

        migrationBuilder.DropTable(
            name: "Hasatlar");

        migrationBuilder.DropTable(
            name: "Ilaclar");

        migrationBuilder.DropTable(
            name: "TarlaIslemleri");

        migrationBuilder.DropTable(
            name: "YemKayitlari");

        migrationBuilder.DropTable(
            name: "AspNetRoles");

        migrationBuilder.DropTable(
            name: "AspNetUsers");

        migrationBuilder.DropTable(
            name: "Araclar");

        migrationBuilder.DropTable(
            name: "Ekimler");

        migrationBuilder.DropTable(
            name: "Hayvanlar");

        migrationBuilder.DropTable(
            name: "Tarlalar");
    }
}
