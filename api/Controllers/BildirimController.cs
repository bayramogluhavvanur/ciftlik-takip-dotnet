using Ciftlik.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Ciftlik.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/bildirimler")]
public class BildirimController(AppDbContext db) : ControllerBase
{
    public record BildirimOgesi(string Konu, string AltBilgi, DateOnly Tarih, string Tur, string Route);

    [HttpGet]
    public async Task<IActionResult> Getir()
    {
        var bugun = DateOnly.FromDateTime(DateTime.UtcNow);
        var sonTarih = bugun.AddDays(30);

        var belgeler = await db.Belgeler
            .Include(b => b.Arac)
            .Where(b => b.BitisTarihi >= bugun && b.BitisTarihi <= sonTarih)
            .Select(b => new BildirimOgesi(
                b.BelgeTuru,
                b.Arac != null ? b.Arac.Marka + " " + b.Arac.ModelAdi : "Araç",
                b.BitisTarihi,
                "belge",
                "/belgeler"
            ))
            .ToListAsync();

        var asilar = await db.Asilar
            .Include(a => a.Hayvan)
            .Where(a => a.Durum == "Olacak" && a.Tarih >= bugun && a.Tarih <= sonTarih)
            .Select(a => new BildirimOgesi(
                a.AsiAdi,
                a.Hayvan != null ? (a.Hayvan.KupeNo ?? a.Hayvan.Isim ?? "Hayvan") : "Hayvan",
                a.Tarih,
                "asi",
                "/asilar"
            ))
            .ToListAsync();

        var bakimlar = await db.Bakimlar
            .Include(b => b.Arac)
            .Where(b => b.SonrakiBakimTarihi != null && b.SonrakiBakimTarihi >= bugun && b.SonrakiBakimTarihi <= sonTarih)
            .Select(b => new BildirimOgesi(
                b.BakimTuru,
                b.Arac != null ? b.Arac.Marka + " " + b.Arac.ModelAdi : "Araç",
                b.SonrakiBakimTarihi!.Value,
                "bakim",
                "/bakimlar"
            ))
            .ToListAsync();

        var liste = belgeler
            .Concat(asilar)
            .Concat(bakimlar)
            .OrderBy(x => x.Tarih)
            .ToList();

        return Ok(liste);
    }

    [HttpGet("takvim")]
    public async Task<IActionResult> Takvim(int yil, int ay)
    {
        if (yil < 2000 || yil > 2100 || ay < 1 || ay > 12)
            return BadRequest(new { mesaj = "Geçersiz yıl veya ay." });

        var baslangic = new DateOnly(yil, ay, 1);
        var bitis = baslangic.AddMonths(1).AddDays(-1);

        var belgeler = await db.Belgeler
            .Include(b => b.Arac)
            .Where(b => b.BitisTarihi >= baslangic && b.BitisTarihi <= bitis)
            .Select(b => new BildirimOgesi(
                b.BelgeTuru,
                b.Arac != null ? b.Arac.Marka + " " + b.Arac.ModelAdi : "Araç",
                b.BitisTarihi,
                "belge",
                "/belgeler"
            ))
            .ToListAsync();

        var asilar = await db.Asilar
            .Include(a => a.Hayvan)
            .Where(a => a.Tarih >= baslangic && a.Tarih <= bitis)
            .Select(a => new BildirimOgesi(
                a.AsiAdi,
                a.Hayvan != null ? (a.Hayvan.KupeNo ?? a.Hayvan.Isim ?? "Hayvan") : "Hayvan",
                a.Tarih,
                "asi",
                "/asilar"
            ))
            .ToListAsync();

        var bakimlar = await db.Bakimlar
            .Include(b => b.Arac)
            .Where(b => b.SonrakiBakimTarihi != null && b.SonrakiBakimTarihi >= baslangic && b.SonrakiBakimTarihi <= bitis)
            .Select(b => new BildirimOgesi(
                b.BakimTuru,
                b.Arac != null ? b.Arac.Marka + " " + b.Arac.ModelAdi : "Araç",
                b.SonrakiBakimTarihi!.Value,
                "bakim",
                "/bakimlar"
            ))
            .ToListAsync();

        var hasatlar = await db.Hasatlar
     .Where(h => h.BicimTarihi >= baslangic && h.BicimTarihi <= bitis)
     .Select(h => new BildirimOgesi(
         h.UrunTuru,
         h.BalyaSayisi + " balya",
         h.BicimTarihi,
         "hasat",
         "/hasatlar"
     ))
     .ToListAsync();

        var islemler = await db.TarlaIslemleri
            .Include(i => i.Tarla)
            .Where(i => i.Tarih >= baslangic && i.Tarih <= bitis)
            .Select(i => new BildirimOgesi(
                i.IslemTuru,
                i.Tarla != null ? i.Tarla.Isim : "Tarla",
                i.Tarih,
                "islem",
                "/tarla-islemleri"
            ))
            .ToListAsync();

        return Ok(belgeler
            .Concat(asilar)
            .Concat(bakimlar)
            .Concat(hasatlar)
            .Concat(islemler)
            .OrderBy(x => x.Tarih)
            .ToList());
    }
}