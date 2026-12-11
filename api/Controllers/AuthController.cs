using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Ciftlik.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(UserManager<IdentityUser> kullanicilar, IConfiguration ayar) : ControllerBase
{
public record GirisIstegi(string KullaniciAdi, string Sifre);
    public record KayitIstegi(string KullaniciAdi, string Email, string Telefon, string Sifre);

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
                new Claim("sahip", kullanici.Id), // verilerin sahibi: şimdilik kullanıcının kendisi
            }),
            Issuer = ayar["Jwt:Issuer"],
            Audience = ayar["Jwt:Audience"],
            Expires = DateTime.UtcNow.AddHours(12),
            SigningCredentials = new SigningCredentials(anahtar, SecurityAlgorithms.HmacSha256),
        };

        return Ok(new { token = new JsonWebTokenHandler().CreateToken(tanim) });
    }
}