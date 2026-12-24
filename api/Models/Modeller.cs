using System.ComponentModel.DataAnnotations;

namespace Ciftlik.Api.Models;

public interface IVarlik
{
    int Id { get; set; }
}

// ---------- Tarla tarafı ----------
public class Tarla : IVarlik
{
    public int Id { get; set; }
    [Required, MaxLength(100)] public string Isim { get; set; } = "";
    public decimal? Donum { get; set; }
    public string? Notlar { get; set; }
}

public class Ekim : IVarlik
{
    public int Id { get; set; }
    public int TarlaId { get; set; }
    public Tarla? Tarla { get; set; }
    [Required] public string Urun { get; set; } = "";
    public DateOnly EkimTarihi { get; set; }
    public DateOnly? TahminiBicimTarihi { get; set; }
}

public class TarlaIslemi : IVarlik
{
    public int Id { get; set; }
    public int TarlaId { get; set; }
    public Tarla? Tarla { get; set; }
    [Required] public string IslemTuru { get; set; } = "";   // gübreleme, ilaçlama, sürme...
    public DateOnly Tarih { get; set; }
    public string? MaddeVeMiktar { get; set; }
    public string? Notlar { get; set; }
}

public class Hasat : IVarlik
{
    public int Id { get; set; }
    public int EkimId { get; set; }
    public Ekim? Ekim { get; set; }
    public DateOnly BicimTarihi { get; set; }
    [Required] public string UrunTuru { get; set; } = "";    // Ot, Saman, Yonca
    public int BalyaSayisi { get; set; }
}

// ---------- Hayvan tarafı ----------
public class Hayvan : IVarlik
{
    public int Id { get; set; }
    public string? KupeNo { get; set; }
    public string? Isim { get; set; }
    public string? Cins { get; set; }
    [Required] public string Cinsiyet { get; set; } = "disi";  // disi / erkek
    public DateOnly? DogumTarihi { get; set; }
    [Required] public string Durum { get; set; } = "Sürüde";
}

public class Asi : IVarlik
{
    public int Id { get; set; }
    public int HayvanId { get; set; }
    public Hayvan? Hayvan { get; set; }
    [Required] public string AsiAdi { get; set; } = "";
    [Required] public string Durum { get; set; } = "Oldu";     // Oldu / Olacak
    public DateOnly Tarih { get; set; }
    public DateOnly? SonrakiAsiTarihi { get; set; }
}

public class YemKaydi : IVarlik
{
    public int Id { get; set; }
    [Required] public string Islem { get; set; } = "Verildi";  // Alındı / Verildi
    public DateOnly Tarih { get; set; }
    [Required] public string YemTuru { get; set; } = "";
    public decimal MiktarKg { get; set; }
    public decimal? ToplamFiyat { get; set; }
    public int? HayvanId { get; set; }                         // boşsa tüm sürü
    public Hayvan? Hayvan { get; set; }
    public string? Notlar { get; set; }
}

public class Ilac : IVarlik
{
    public int Id { get; set; }
    public int? HayvanId { get; set; }
    public Hayvan? Hayvan { get; set; }
    [Required] public string IlacAdi { get; set; } = "";
    public DateOnly Tarih { get; set; }
    public decimal Fiyat { get; set; }
    public string? Notlar { get; set; }
}

// ---------- Araç tarafı ----------
public class Arac : IVarlik
{
    public int Id { get; set; }
    [Required] public string Tur { get; set; } = "araba";      // araba / traktor
    [Required] public string Marka { get; set; } = "";
    [Required] public string ModelAdi { get; set; } = "";
    public string? Plaka { get; set; }
    public int KmVeyaSaat { get; set; }
}

public class Bakim : IVarlik
{
    public int Id { get; set; }
    public int AracId { get; set; }
    public Arac? Arac { get; set; }
    [Required] public string BakimTuru { get; set; } = "";
    public DateOnly Tarih { get; set; }
    public int? KmVeyaSaat { get; set; }
    public DateOnly? SonrakiBakimTarihi { get; set; }
    public int? SonrakiBakimKm { get; set; }
    public decimal Fiyat { get; set; }
    public string? Notlar { get; set; }
}

public class Belge : IVarlik
{
    public int Id { get; set; }
    public int AracId { get; set; }
    public Arac? Arac { get; set; }
    [Required] public string BelgeTuru { get; set; } = "";    // Muayene, Sigorta, Kasko
    public DateOnly BitisTarihi { get; set; }
}

public class BildirimKaydi
{
    public int Id { get; set; }
    public string Tur { get; set; } = "";       // "Belge", "Asi", "Bakim"
    public int KayitId { get; set; }
    public string SahipId { get; set; } = "";
    public int KalanGunEsigi { get; set; }      // 7 veya 1 gibi
    public DateTime GonderimTarihi { get; set; } = DateTime.UtcNow;
}