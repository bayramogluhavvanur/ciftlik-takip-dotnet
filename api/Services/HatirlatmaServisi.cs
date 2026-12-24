using Ciftlik.Api.Data;
using Ciftlik.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Ciftlik.Api.Services;

public class HatirlatmaServisi(IServiceScopeFactory scopeFactory, ILogger<HatirlatmaServisi> logger)
    : BackgroundService
{
    private static readonly int[] Esikler = [7, 1, 0];

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // API tamamen ayağa kalktıktan sonra ilk taramayı yap
        await Task.Delay(TimeSpan.FromSeconds(15), stoppingToken);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await KontrolleriCalistirAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Hatırlatma servisi çalışırken hata oluştu.");
            }

            // Her 24 saatte bir tekrarla (test ederken FromMinutes(1) yapabilirsin)
            await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
        }
    }

    private async Task KontrolleriCalistirAsync(CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var mail = scope.ServiceProvider.GetRequiredService<MailServisi>();

        var bugun = DateOnly.FromDateTime(DateTime.Today);
        var maxTarih = bugun.AddDays(7);

        var kullaniciEmailleri = await db.Users
            .Where(u => u.Email != null && u.Email != "")
            .ToDictionaryAsync(u => u.Id, u => u.Email!, ct);

        // 1. Yaklaşan Araç Belgeleri
        var belgeler = await db.Belgeler
            .IgnoreQueryFilters()
            .Include(b => b.Arac)
            .Where(b => b.BitisTarihi >= bugun && b.BitisTarihi <= maxTarih)
            .Select(b => new
            {
                b.Id,
                SahipId = EF.Property<string>(b, "SahipId"),
                b.BelgeTuru,
                b.BitisTarihi,
                AracAdi = b.Arac != null ? $"{b.Arac.Marka} {b.Arac.ModelAdi}" : "Araç"
            })
            .ToListAsync(ct);

        foreach (var b in belgeler)
        {
            var kalan = b.BitisTarihi.DayNumber - bugun.DayNumber;
            await BildirimGonderIfYeniAsync(db, mail, kullaniciEmailleri, "Belge", b.Id, b.SahipId, kalan,
                $"Belge Hatırlatması: {b.BelgeTuru}",
                $"<p><strong>{b.AracAdi}</strong> aracınızın <strong>{b.BelgeTuru}</strong> belgesinin bitişine <strong>{kalan} gün</strong> kaldı ({b.BitisTarihi:dd.MM.yyyy}).</p>", ct);
        }

        // 2. Planlanan Aşılar
        var asilar = await db.Asilar
            .IgnoreQueryFilters()
            .Include(a => a.Hayvan)
            .Where(a => a.Durum == "Olacak" && a.Tarih >= bugun && a.Tarih <= maxTarih)
            .Select(a => new
            {
                a.Id,
                SahipId = EF.Property<string>(a, "SahipId"),
                a.AsiAdi,
                a.Tarih,
                HayvanAdi = a.Hayvan != null ? (a.Hayvan.KupeNo ?? a.Hayvan.Isim ?? "Hayvan") : "Hayvan"
            })
            .ToListAsync(ct);

        foreach (var a in asilar)
        {
            var kalan = a.Tarih.DayNumber - bugun.DayNumber;
            await BildirimGonderIfYeniAsync(db, mail, kullaniciEmailleri, "Asi", a.Id, a.SahipId, kalan,
                $"Aşı Hatırlatması: {a.AsiAdi}",
                $"<p><strong>{a.HayvanAdi}</strong> için planlanan <strong>{a.AsiAdi}</strong> aşısına <strong>{kalan} gün</strong> kaldı ({a.Tarih:dd.MM.yyyy}).</p>", ct);
        }

        // 3. Yaklaşan Araç Bakımları
        var bakimlar = await db.Bakimlar
            .IgnoreQueryFilters()
            .Include(b => b.Arac)
            .Where(b => b.SonrakiBakimTarihi != null && b.SonrakiBakimTarihi >= bugun && b.SonrakiBakimTarihi <= maxTarih)
            .Select(b => new
            {
                b.Id,
                SahipId = EF.Property<string>(b, "SahipId"),
                b.BakimTuru,
                Tarih = b.SonrakiBakimTarihi!.Value,
                AracAdi = b.Arac != null ? $"{b.Arac.Marka} {b.Arac.ModelAdi}" : "Araç"
            })
            .ToListAsync(ct);

        foreach (var b in bakimlar)
        {
            var kalan = b.Tarih.DayNumber - bugun.DayNumber;
            await BildirimGonderIfYeniAsync(db, mail, kullaniciEmailleri, "Bakim", b.Id, b.SahipId, kalan,
                $"Bakım Hatırlatması: {b.BakimTuru}",
                $"<p><strong>{b.AracAdi}</strong> aracınızın <strong>{b.BakimTuru}</strong> bakımına <strong>{kalan} gün</strong> kaldı ({b.Tarih:dd.MM.yyyy}).</p>", ct);
        }

        await db.SaveChangesAsync(ct);
    }

    private static async Task BildirimGonderIfYeniAsync(
        AppDbContext db, MailServisi mail, Dictionary<string, string> emailler,
        string tur, int kayitId, string sahipId, int kalanGun,
        string konu, string icerik, CancellationToken ct)
    {
        var esik = Esikler.FirstOrDefault(e => kalanGun <= e);
        if (!Esikler.Contains(kalanGun) && kalanGun > 7) return;
        if (!emailler.TryGetValue(sahipId, out var email)) return;

        var gonderildiMi = await db.BildirimKayitlari.AnyAsync(
            k => k.Tur == tur && k.KayitId == kayitId && k.KalanGunEsigi == esik, ct);
        if (gonderildiMi) return;

        await mail.GonderAsync(email, konu, icerik);
        db.BildirimKayitlari.Add(new BildirimKaydi
        {
            Tur = tur,
            KayitId = kayitId,
            SahipId = sahipId,
            KalanGunEsigi = esik
        });
    }
}