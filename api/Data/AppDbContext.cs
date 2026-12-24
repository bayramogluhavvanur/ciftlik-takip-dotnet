using System.Linq.Expressions;
using Ciftlik.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Ciftlik.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options, IKullaniciServisi kullanici)
    : IdentityDbContext<IdentityUser>(options)
{
    public DbSet<Tarla> Tarlalar => Set<Tarla>();
    public DbSet<Ekim> Ekimler => Set<Ekim>();
    public DbSet<TarlaIslemi> TarlaIslemleri => Set<TarlaIslemi>();
    public DbSet<Hasat> Hasatlar => Set<Hasat>();
    public DbSet<Hayvan> Hayvanlar => Set<Hayvan>();
    public DbSet<Asi> Asilar => Set<Asi>();
    public DbSet<YemKaydi> YemKayitlari => Set<YemKaydi>();
    public DbSet<Ilac> Ilaclar => Set<Ilac>();
    public DbSet<Arac> Araclar => Set<Arac>();
    public DbSet<Bakim> Bakimlar => Set<Bakim>();
    public DbSet<Belge> Belgeler => Set<Belge>();
    public DbSet<BildirimKaydi> BildirimKayitlari => Set<BildirimKaydi>();

    // Sorgu filtresi bu özelliği her sorguda güncel değeriyle okur.
    public string? MevcutSahipId => kullanici.SahipId;

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<YemKaydi>().HasOne(y => y.Hayvan).WithMany()
            .HasForeignKey(y => y.HayvanId).OnDelete(DeleteBehavior.SetNull);
        builder.Entity<Ilac>().HasOne(i => i.Hayvan).WithMany()
            .HasForeignKey(i => i.HayvanId).OnDelete(DeleteBehavior.SetNull);

        // IVarlik olan her tabloya SahipId sütunu ve "sadece kendi kayıtların" filtresi ekle.
        foreach (var tip in builder.Model.GetEntityTypes()
                     .Where(t => typeof(IVarlik).IsAssignableFrom(t.ClrType)).ToList())
        {
            var varlik = builder.Entity(tip.ClrType);
            varlik.Property<string>("SahipId").IsRequired().HasMaxLength(450);
            varlik.HasIndex("SahipId");

            var e = Expression.Parameter(tip.ClrType, "e");
            var sahip = Expression.Call(typeof(EF), nameof(EF.Property), new[] { typeof(string) },
                e, Expression.Constant("SahipId"));
            var mevcut = Expression.Property(Expression.Constant(this), nameof(MevcutSahipId));
            varlik.HasQueryFilter(Expression.Lambda(Expression.Equal(sahip, mevcut), e));
        }
    }

    // Yeni kayıtların sahibini otomatik yaz.
    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        foreach (var kayit in ChangeTracker.Entries<IVarlik>().Where(k => k.State == EntityState.Added))
            kayit.Property("SahipId").CurrentValue = MevcutSahipId;

        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }
}