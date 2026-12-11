using Ciftlik.Api.Data;
using Ciftlik.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;

namespace Ciftlik.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public abstract class CrudController<T>(AppDbContext db) : ControllerBase where T : class, IVarlik
{
    protected AppDbContext Db => db;
    private static readonly JsonSerializerOptions JsonAyar = new(JsonSerializerDefaults.Web);
    private IDistributedCache? Cache => HttpContext.RequestServices.GetService<IDistributedCache>();
    private string CacheAnahtari => $"liste:{typeof(T).Name}:{db.MevcutSahipId}";

    private async Task CacheTemizle()
    {
      if (Cache is null) return;
      try { await Cache.RemoveAsync(CacheAnahtari); } catch { }
    }

    protected virtual IQueryable<T> Sorgu() => db.Set<T>().AsNoTracking();

    // Başka tabloya bağlı alanlar (tarlaId gibi) bu kullanıcının kayıtlarına mı işaret ediyor?
    protected virtual Task<bool> BaglantilarGecerli(T veri) => Task.FromResult(true);

    // İstemci iç içe nesne (ör. tarla) gönderirse yok say.
    private void IliskileriTemizle(T veri)
    {
        foreach (var nav in db.Entry(veri).Navigations)
            nav.CurrentValue = null;
    }

[HttpGet]
public async Task<ActionResult<List<T>>> Listele()
{
    if (Cache is not null)
    {
        try
        {
            var kayitli = await Cache.GetStringAsync(CacheAnahtari);
            if (kayitli is not null)
                return JsonSerializer.Deserialize<List<T>>(kayitli, JsonAyar)!;
        }
        catch { }
    }

    var liste = await Sorgu().OrderByDescending(x => x.Id).ToListAsync();

    if (Cache is not null)
    {
        try
        {
            await Cache.SetStringAsync(
                CacheAnahtari,
                JsonSerializer.Serialize(liste, JsonAyar),
                new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5) });
        }
        catch { }
    }

    return liste;
}

    [HttpGet("{id:int}")]
    public async Task<ActionResult<T>> Getir(int id)
    {
        var veri = await Sorgu().FirstOrDefaultAsync(x => x.Id == id);
        return veri is null ? NotFound() : veri;
    }

    [HttpPost]
    public async Task<ActionResult<T>> Ekle(T veri)
    {
        IliskileriTemizle(veri);
        veri.Id = 0;
        if (!await BaglantilarGecerli(veri)) return BadRequest(new { mesaj = "Geçersiz bağlantı." });

        db.Set<T>().Add(veri);
        await db.SaveChangesAsync();
        await CacheTemizle();
        return CreatedAtAction(nameof(Getir), new { id = veri.Id }, veri);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Guncelle(int id, T veri)
    {
        if (id != veri.Id) return BadRequest();
        IliskileriTemizle(veri);

        var mevcut = await db.Set<T>().FirstOrDefaultAsync(x => x.Id == id); // sorgu filtresi uygulanır
        if (mevcut is null) return NotFound();
        if (!await BaglantilarGecerli(veri)) return BadRequest(new { mesaj = "Geçersiz bağlantı." });

        db.Entry(mevcut).CurrentValues.SetValues(veri);
        await db.SaveChangesAsync();
        await CacheTemizle();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Sil(int id)
    {
        var veri = await db.Set<T>().FirstOrDefaultAsync(x => x.Id == id);
        if (veri is null) return NotFound();
        db.Set<T>().Remove(veri);
        await db.SaveChangesAsync();
        await CacheTemizle();
        return NoContent();
    }
}