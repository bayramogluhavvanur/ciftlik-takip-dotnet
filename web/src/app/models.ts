export interface Tarla {
  id: number;
  isim: string;
  donum: number | null;
  notlar: string | null;
}

export interface Ekim {
  id: number;
  tarlaId: number;
  tarla?: Tarla | null;
  urun: string;
  ekimTarihi: string; // "2026-11-27" biçiminde gelir
  tahminiBicimTarihi: string | null;
}
export interface TarlaIslemi {
    id: number;
    tarlaId: number;
    tarla?: Tarla | null;
    islemTuru: string;
    tarih: string;
    maddeVeMiktar: string | null;
    notlar: string | null;
}

export interface Hasat {
    id: number;
    ekimId: number;
    ekim?: Ekim | null;
    bicimTarihi: string;
    urunTuru: string;
    balyaSayisi: number;
}

export interface Hayvan {
    id: number;
    kupeNo: string | null;
    isim: string | null;
    cins: string | null;
    cinsiyet: string;
    dogumTarihi: string | null;
    durum: string;
}

export interface Asi {
    id: number;
    hayvanId: number;
    hayvan?: Hayvan | null;
    asiAdi: string;
    durum: string;
    tarih: string;
    sonrakiAsiTarihi: string | null;
}

export interface YemKaydi {
    id: number;
    islem: string;
    tarih: string;
    yemTuru: string;
    miktarKg: number;
    toplamFiyat: number | null;
    hayvanId: number | null;
    hayvan?: Hayvan | null;
    notlar: string | null;
}

export interface Ilac {
    id: number;
    hayvanId: number | null;
    hayvan?: Hayvan | null;
    ilacAdi: string;
    tarih: string;
    fiyat: number;
    notlar: string | null;
}

export interface Arac {
    id: number;
    tur: string;
    marka: string;
    modelAdi: string;
    plaka: string | null;
    kmVeyaSaat: number;
}

export interface Bakim {
    id: number;
    aracId: number;
    arac?: Arac | null;
    bakimTuru: string;
    tarih: string;
    kmVeyaSaat: number | null;
    sonrakiBakimTarihi: string | null;
    sonrakiBakimKm: number | null;
    fiyat: number;
    notlar: string | null;
}

export interface Belge {
    id: number;
    aracId: number;
    arac?: Arac | null;
    belgeTuru: string;
    bitisTarihi: string;
}