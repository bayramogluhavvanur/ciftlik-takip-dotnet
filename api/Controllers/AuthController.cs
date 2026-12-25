using System.Security.Claims;
using System.Text;
using Ciftlik.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.RateLimiting;

namespace Ciftlik.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    UserManager<IdentityUser> kullanicilar,
    IConfiguration ayar,
    MailServisi mailServisi) : ControllerBase
{
    public record GirisIstegi(string KullaniciAdi, string Sifre);
    public record KayitIstegi(string KullaniciAdi, string Email, string Telefon, string Sifre);
    public record ProfilGuncelleIstegi(string Email, string Telefon);
    public record SifremiUnuttumIstegi(string Email);
    public record SifreSifirlaIstegi(string Email, string Token, string YeniSifre);
    public record SifreDegistirIstegi(string MevcutSifre, string YeniSifre);

    [EnableRateLimiting("auth")]
    [HttpPost("kayit")]
    public async Task<IActionResult> Kayit(KayitIstegi istek)
    {
        var kullanici = new IdentityUser
        {
            UserName = istek.KullaniciAdi,
            Email = istek.Email,
            PhoneNumber = istek.Telefon
        };

        var sonuc = await kullanicilar.CreateAsync(kullanici, istek.Sifre);
        if (!sonuc.Succeeded)
            return BadRequest(new { hatalar = sonuc.Errors.Select(e => e.Description) });

        return await Giris(new GirisIstegi(istek.KullaniciAdi, istek.Sifre));
    }

    [HttpPost("giris")]
    public async Task<IActionResult> Giris(GirisIstegi istek)
    {
        var kullanici = await kullanicilar.FindByNameAsync(istek.KullaniciAdi);
        if (kullanici is null || !await kullanicilar.CheckPasswordAsync(kullanici, istek.Sifre))
            return Unauthorized(new { mesaj = "Kullanıcı adı veya şifre hatalı." });

        var anahtar = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(ayar["Jwt:Key"]!));
        var tanim = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, kullanici.Id),
                new Claim(ClaimTypes.Name, kullanici.UserName!),
                new Claim("sahip", kullanici.Id),
            }),
            Issuer = ayar["Jwt:Issuer"],
            Audience = ayar["Jwt:Audience"],
            Expires = DateTime.UtcNow.AddHours(12),
            SigningCredentials = new SigningCredentials(anahtar, SecurityAlgorithms.HmacSha256),
        };

        return Ok(new { token = new JsonWebTokenHandler().CreateToken(tanim) });
    }

    [Authorize]
    [HttpGet("profil")]
    public async Task<IActionResult> ProfilGetir()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Unauthorized();

        var kullanici = await kullanicilar.FindByIdAsync(userId);
        if (kullanici is null) return NotFound();

        return Ok(new
        {
            kullaniciAdi = kullanici.UserName,
            email = kullanici.Email,
            telefon = kullanici.PhoneNumber
        });
    }

    [Authorize]
    [HttpPut("profil")]
    public async Task<IActionResult> ProfilGuncelle(ProfilGuncelleIstegi istek)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Unauthorized();

        var kullanici = await kullanicilar.FindByIdAsync(userId);
        if (kullanici is null) return NotFound();

        kullanici.Email = istek.Email;
        kullanici.PhoneNumber = istek.Telefon;

        var sonuc = await kullanicilar.UpdateAsync(kullanici);
        if (!sonuc.Succeeded)
            return BadRequest(new { hatalar = sonuc.Errors.Select(e => e.Description) });

        return Ok(new { mesaj = "Profil güncellendi." });
    }
    [Authorize]
    [HttpPost("sifre-degistir")]
    public async Task<IActionResult> SifreDegistir(SifreDegistirIstegi istek)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Unauthorized();

        var kullanici = await kullanicilar.FindByIdAsync(userId);
        if (kullanici is null) return NotFound();

        var sonuc = await kullanicilar.ChangePasswordAsync(kullanici, istek.MevcutSifre, istek.YeniSifre);
        if (!sonuc.Succeeded)
            return BadRequest(new { hatalar = sonuc.Errors.Select(e => e.Description) });

        return Ok(new { mesaj = "Şifre başarıyla değiştirildi." });
    }

    [HttpPost("sifremi-unuttum")]
    public async Task<IActionResult> SifremiUnuttum(SifremiUnuttumIstegi istek)
    {
        var kullanici = await kullanicilar.FindByEmailAsync(istek.Email);

        if (kullanici is not null)
        {
            var token = await kullanicilar.GeneratePasswordResetTokenAsync(kullanici);
            var guvenliToken = Uri.EscapeDataString(token);
            var guvenliEmail = Uri.EscapeDataString(istek.Email);
            var link = $"http://localhost:4200/sifre-sifirla?email={guvenliEmail}&token={guvenliToken}";

            await mailServisi.GonderAsync(
                istek.Email,
                "Şifre Sıfırlama",
                $"<p>Şifreni sıfırlamak için <a href=\"{link}\">buraya tıkla</a>.</p>"
            );
        }

        return Ok(new { mesaj = "E-posta kayıtlıysa şifre sıfırlama bağlantısı gönderildi." });
    }

    [HttpPost("sifre-sifirla")]
    public async Task<IActionResult> SifreSifirla(SifreSifirlaIstegi istek)
    {
        var kullanici = await kullanicilar.FindByEmailAsync(istek.Email);
        if (kullanici is null)
            return BadRequest(new { mesaj = "Geçersiz istek." });

        var sonuc = await kullanicilar.ResetPasswordAsync(kullanici, istek.Token, istek.YeniSifre);
        if (!sonuc.Succeeded)
            return BadRequest(new { hatalar = sonuc.Errors.Select(e => e.Description) });

        return Ok(new { mesaj = "Şifre başarıyla güncellendi." });
    }
    private static readonly string FotoKlasoru = "/data/profil-fotolari";
    private static readonly string[] IzinliUzantilar = [".jpg", ".jpeg", ".png", ".webp"];

    [Authorize]
    [HttpPost("profil-foto")]
    public async Task<IActionResult> ProfilFotoYukle(IFormFile dosya)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Unauthorized();

        if (dosya is null || dosya.Length == 0)
            return BadRequest(new { mesaj = "Dosya seçilmedi." });

        if (dosya.Length > 2 * 1024 * 1024)
            return BadRequest(new { mesaj = "Fotoğraf en fazla 2 MB olabilir." });

        var uzanti = Path.GetExtension(dosya.FileName).ToLowerInvariant();
        if (!IzinliUzantilar.Contains(uzanti))
            return BadRequest(new { mesaj = "Sadece JPG, PNG veya WEBP yüklenebilir." });

        Directory.CreateDirectory(FotoKlasoru);

        foreach (var eski in Directory.GetFiles(FotoKlasoru, $"{userId}.*"))
            System.IO.File.Delete(eski);

        var hedef = Path.Combine(FotoKlasoru, $"{userId}{uzanti}");
        await using var stream = new FileStream(hedef, FileMode.Create);
        await dosya.CopyToAsync(stream);

        return Ok(new { mesaj = "Profil fotoğrafı güncellendi." });
    }

    [Authorize]
    [HttpGet("profil-foto")]
    public IActionResult ProfilFotoGetir()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Unauthorized();

        if (!Directory.Exists(FotoKlasoru)) return NotFound();

        var dosya = Directory.GetFiles(FotoKlasoru, $"{userId}.*").FirstOrDefault();
        if (dosya is null) return NotFound();

        var uzanti = Path.GetExtension(dosya).ToLowerInvariant();
        var contentType = uzanti switch
        {
            ".png" => "image/png",
            ".webp" => "image/webp",
            _ => "image/jpeg"
        };

        return PhysicalFile(dosya, contentType);
    }

    [Authorize]
    [HttpDelete("profil-foto")]
    public IActionResult ProfilFotoSil()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId is null) return Unauthorized();

        if (Directory.Exists(FotoKlasoru))
        {
            foreach (var eski in Directory.GetFiles(FotoKlasoru, $"{userId}.*"))
                System.IO.File.Delete(eski);
        }

        return Ok(new { mesaj = "Profil fotoğrafı silindi." });
    }
}