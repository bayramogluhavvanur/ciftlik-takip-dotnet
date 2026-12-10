// "2026-11-27" -> "27.11.2026"
export function tarihYaz(tarih: string | null | undefined): string {
  return tarih ? tarih.split('-').reverse().join('.') : '';
}