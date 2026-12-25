export function csvIndir(dosyaAdi: string, basliklar: string[], satirlar: (string | number | null | undefined)[][]) {
    const temizle = (deger: string | number | null | undefined) => {
        const metin = String(deger ?? '').replaceAll('"', '""');
        return `"${metin}"`;
    };

    const icerik = [
        basliklar.map(temizle).join(';'),
        ...satirlar.map((satir) => satir.map(temizle).join(';'))
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + icerik], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = dosyaAdi.endsWith('.csv') ? dosyaAdi : `${dosyaAdi}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}