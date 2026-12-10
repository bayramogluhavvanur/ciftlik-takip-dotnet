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