using Ciftlik.Api.Data;
using Ciftlik.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Ciftlik.Api.Controllers;

public class TarlalarController(AppDbContext db) : CrudController<Tarla>(db) { }

public class EkimlerController(AppDbContext db) : CrudController<Ekim>(db)
{
    protected override IQueryable<Ekim> Sorgu() => Db.Ekimler.AsNoTracking().Include(e => e.Tarla);
    protected override Task<bool> BaglantilarGecerli(Ekim v) => Db.Tarlalar.AnyAsync(t => t.Id == v.TarlaId);
}

public class TarlaIslemleriController(AppDbContext db) : CrudController<TarlaIslemi>(db)
{
    protected override IQueryable<TarlaIslemi> Sorgu() => Db.TarlaIslemleri.AsNoTracking().Include(x => x.Tarla);
    protected override Task<bool> BaglantilarGecerli(TarlaIslemi v) => Db.Tarlalar.AnyAsync(t => t.Id == v.TarlaId);
}

public class HasatlarController(AppDbContext db) : CrudController<Hasat>(db)
{
    protected override IQueryable<Hasat> Sorgu() =>
        Db.Hasatlar.AsNoTracking().Include(h => h.Ekim).ThenInclude(e => e!.Tarla);
    protected override Task<bool> BaglantilarGecerli(Hasat v) => Db.Ekimler.AnyAsync(e => e.Id == v.EkimId);
}

public class HayvanlarController(AppDbContext db) : CrudController<Hayvan>(db) { }

public class AsilarController(AppDbContext db) : CrudController<Asi>(db)
{
    protected override IQueryable<Asi> Sorgu() => Db.Asilar.AsNoTracking().Include(a => a.Hayvan);
    protected override Task<bool> BaglantilarGecerli(Asi v) => Db.Hayvanlar.AnyAsync(h => h.Id == v.HayvanId);
}

public class YemKayitlariController(AppDbContext db) : CrudController<YemKaydi>(db)
{
    protected override IQueryable<YemKaydi> Sorgu() => Db.YemKayitlari.AsNoTracking().Include(y => y.Hayvan);
    protected override Task<bool> BaglantilarGecerli(YemKaydi v) =>
        v.HayvanId is null ? Task.FromResult(true) : Db.Hayvanlar.AnyAsync(h => h.Id == v.HayvanId);
}

public class IlaclarController(AppDbContext db) : CrudController<Ilac>(db)
{
    protected override IQueryable<Ilac> Sorgu() => Db.Ilaclar.AsNoTracking().Include(i => i.Hayvan);
    protected override Task<bool> BaglantilarGecerli(Ilac v) =>
        v.HayvanId is null ? Task.FromResult(true) : Db.Hayvanlar.AnyAsync(h => h.Id == v.HayvanId);
}

public class AraclarController(AppDbContext db) : CrudController<Arac>(db) { }

public class BakimlarController(AppDbContext db) : CrudController<Bakim>(db)
{
    protected override IQueryable<Bakim> Sorgu() => Db.Bakimlar.AsNoTracking().Include(b => b.Arac);
    protected override Task<bool> BaglantilarGecerli(Bakim v) => Db.Araclar.AnyAsync(a => a.Id == v.AracId);
}

public class BelgelerController(AppDbContext db) : CrudController<Belge>(db)
{
    protected override IQueryable<Belge> Sorgu() => Db.Belgeler.AsNoTracking().Include(b => b.Arac);
    protected override Task<bool> BaglantilarGecerli(Belge v) => Db.Araclar.AnyAsync(a => a.Id == v.AracId);
}