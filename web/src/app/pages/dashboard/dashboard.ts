import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../api.service';
import { DilService } from '../../dil.service';
import { CevirPipe } from '../../cevir.pipe';
import { Arac, Asi, Belge, Ekim, Hayvan, Tarla } from '../../models';
import { tarihYaz } from '../../tarih';

interface BakimOzet { tarih: string; fiyat: number; }
interface YemOzet { islem: string; tarih: string; toplamFiyat?: number | null; }
interface IlacOzet { tarih: string; fiyat: number; }
interface HasatOzet { urunTuru: string; balyaSayisi: number; }

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [RouterLink, TableModule, TagModule, ButtonModule, ChartModule, CevirPipe],
    template: `
        <div class="grid grid-cols-12 gap-6">
            <div class="col-span-12 md:col-span-6 xl:col-span-3">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-3">{{ 'DASHBOARD.TARLALAR' | cevir }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-semibold text-2xl">{{ tarlalar().length }} {{ 'DASHBOARD.ADET' | cevir }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-green-100 dark:bg-green-400/10 rounded-lg w-10 h-10">
                            <i class="pi pi-map text-green-600 text-xl"></i>
                        </div>
                    </div>
                    <span class="text-green-600 font-medium">{{ toplamDonum() }} {{ 'DASHBOARD.DONUM' | cevir }} </span>
                    <span class="text-muted-color">{{ 'DASHBOARD.TOPLAM_ALAN' | cevir }}</span>
                </div>
            </div>

            <div class="col-span-12 md:col-span-6 xl:col-span-3">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-3">{{ 'DASHBOARD.EKIMLER' | cevir }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-semibold text-2xl">{{ ekimler().length }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-blue-100 dark:bg-blue-400/10 rounded-lg w-10 h-10">
                            <i class="pi pi-calendar text-blue-600 text-xl"></i>
                        </div>
                    </div>
                    <span class="text-primary font-medium">{{ buYilEkimSayisi() }} {{ 'DASHBOARD.BU_YIL_EKIM' | cevir }} </span>
                    <span class="text-muted-color">{{ 'DASHBOARD.YAPILDI' | cevir }}</span>
                </div>
            </div>

            <div class="col-span-12 md:col-span-6 xl:col-span-3">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-3">{{ 'DASHBOARD.HAYVANLAR' | cevir }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-semibold text-2xl">{{ surudekiHayvanlar() }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-orange-100 dark:bg-orange-400/10 rounded-lg w-10 h-10">
                            <i class="pi pi-heart text-orange-500 text-xl"></i>
                        </div>
                    </div>
                    <span class="text-orange-500 font-medium">{{ bekleyenAsilar().length }} {{ 'DASHBOARD.ASI' | cevir }} </span>
                    <span class="text-muted-color">{{ 'DASHBOARD.BEKLEMEDE' | cevir }}</span>
                </div>
            </div>

            <div class="col-span-12 md:col-span-6 xl:col-span-3">
                <div class="card mb-0">
                    <div class="flex justify-between mb-4">
                        <div>
                            <span class="block text-muted-color font-medium mb-3">{{ 'DASHBOARD.ARACLAR' | cevir }}</span>
                            <div class="text-surface-900 dark:text-surface-0 font-semibold text-2xl">{{ araclar().length }}</div>
                        </div>
                        <div class="flex items-center justify-center bg-purple-100 dark:bg-purple-400/10 rounded-lg w-10 h-10">
                            <i class="pi pi-truck text-purple-500 text-xl"></i>
                        </div>
                    </div>
                    <span class="text-red-500 font-medium">{{ yaklasanBelgeler().length }} {{ 'DASHBOARD.BELGE' | cevir }} </span>
                    <span class="text-muted-color">{{ 'DASHBOARD.OTUZ_GUN' | cevir }}</span>
                </div>
            </div>

            <div class="col-span-12 xl:col-span-8">
                <div class="card">
                    <h3 class="text-lg font-semibold mb-4">{{ dil.dil() === 'en' ? 'Monthly Expenses (Last 6 Months)' : 'Aylık Giderler (Son 6 Ay)' }}</h3>
                    <div class="h-72">
                        <p-chart type="bar" [data]="giderGrafikVerisi()" [options]="grafikAyarlari" height="100%" />
                    </div>
                </div>
            </div>

            <div class="col-span-12 xl:col-span-4">
                <div class="card">
                    <h3 class="text-lg font-semibold mb-4">{{ dil.dil() === 'en' ? 'Harvest Summary (Bales)' : 'Hasat Özeti (Balya)' }}</h3>
                    @if (hasatlar().length === 0) {
                        <div class="h-72 flex items-center justify-center text-muted-color text-sm">
                            {{ dil.dil() === 'en' ? 'No harvest records yet.' : 'Henüz hasat kaydı yok.' }}
                        </div>
                    } @else {
                        <div class="h-72">
                            <p-chart type="doughnut" [data]="hasatGrafikVerisi()" [options]="halkaAyarlari" height="100%" />
                        </div>
                    }
                </div>
            </div>

            <div class="col-span-12 xl:col-span-6">
                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold m-0">{{ 'DASHBOARD.YAKLASAN_BELGELER' | cevir }}</h3>
                        <p-button [label]="'DASHBOARD.TUMUNU_GOR' | cevir" [text]="true" size="small" routerLink="/belgeler" />
                    </div>
                    <p-table [value]="yaklasanBelgeler()" [rows]="5" [paginator]="yaklasanBelgeler().length > 5">
                        <ng-template #header>
                            <tr>
                                <th>{{ 'DASHBOARD.ARAC' | cevir }}</th>
                                <th>{{ 'DASHBOARD.BELGE_COL' | cevir }}</th>
                                <th>{{ 'DASHBOARD.BITIS' | cevir }}</th>
                                <th>{{ 'DASHBOARD.DURUM' | cevir }}</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-b>
                            <tr>
                                <td class="font-medium">{{ b.arac ? (b.arac.marka + ' ' + b.arac.modelAdi) : '-' }}</td>
                                <td>{{ b.belgeTuru }}</td>
                                <td>{{ tarihYaz(b.bitisTarihi) }}</td>
                                <td><p-tag [value]="b.kalan <= 0 ? ('DASHBOARD.SURESI_DOLDU' | cevir) : b.kalan + ' ' + ('DASHBOARD.GUN' | cevir)" [severity]="b.kalan <= 0 ? 'danger' : 'warn'" /></td>
                            </tr>
                        </ng-template>
                        <ng-template #emptymessage>
                            <tr><td colspan="4" class="text-center text-muted-color py-4">{{ 'DASHBOARD.BELGE_YOK' | cevir }}</td></tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>

            <div class="col-span-12 xl:col-span-6">
                <div class="card">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold m-0">{{ 'DASHBOARD.PLANLANAN_ASILAR' | cevir }}</h3>
                        <p-button [label]="'DASHBOARD.TUMUNU_GOR' | cevir" [text]="true" size="small" routerLink="/asilar" />
                    </div>
                    <p-table [value]="bekleyenAsilar()" [rows]="5" [paginator]="bekleyenAsilar().length > 5">
                        <ng-template #header>
                            <tr>
                                <th>{{ 'DASHBOARD.HAYVAN' | cevir }}</th>
                                <th>{{ 'DASHBOARD.ASI_ADI' | cevir }}</th>
                                <th>{{ 'DASHBOARD.TARIH' | cevir }}</th>
                                <th>{{ 'DASHBOARD.DURUM' | cevir }}</th>
                            </tr>
                        </ng-template>
                        <ng-template #body let-a>
                            <tr>
                                <td class="font-medium">{{ a.hayvan?.kupeNo || a.hayvan?.isim || '-' }}</td>
                                <td>{{ a.asiAdi }}</td>
                                <td>{{ tarihYaz(a.tarih) }}</td>
                                <td><p-tag [value]="('durum.' + a.durum) | cevir" severity="warn" /></td>
                            </tr>
                        </ng-template>
                        <ng-template #emptymessage>
                            <tr><td colspan="4" class="text-center text-muted-color py-4">{{ 'DASHBOARD.ASI_YOK' | cevir }}</td></tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
        </div>
    `
})
export class Dashboard implements OnInit {
    private api = inject(ApiService);
    dil = inject(DilService);
    readonly tarihYaz = tarihYaz;

    tarlalar = signal<Tarla[]>([]);
    ekimler = signal<Ekim[]>([]);
    hayvanlar = signal<Hayvan[]>([]);
    asilar = signal<Asi[]>([]);
    belgeler = signal<Belge[]>([]);
    araclar = signal<Arac[]>([]);
    bakimlar = signal<BakimOzet[]>([]);
    yemler = signal<YemOzet[]>([]);
    ilaclar = signal<IlacOzet[]>([]);
    hasatlar = signal<HasatOzet[]>([]);

    readonly grafikAyarlari = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { beginAtZero: true } }
    };

    readonly halkaAyarlari = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } }
    };

    toplamDonum = computed(() =>
        this.tarlalar().reduce((t, x) => t + (x.donum ?? 0), 0)
    );

    buYilEkimSayisi = computed(() => {
        const yil = String(new Date().getFullYear());
        return this.ekimler().filter(e => e.ekimTarihi.startsWith(yil)).length;
    });

    surudekiHayvanlar = computed(() =>
        this.hayvanlar().filter(h => h.durum === 'Sürüde').length
    );

    bekleyenAsilar = computed(() =>
        this.asilar().filter(a => a.durum === 'Olacak')
    );

    yaklasanBelgeler = computed(() => {
        const bugun = new Date();
        bugun.setHours(0, 0, 0, 0);
        return this.belgeler()
            .map(b => ({
                ...b,
                kalan: Math.ceil((new Date(b.bitisTarihi).getTime() - bugun.getTime()) / (1000 * 60 * 60 * 24))
            }))
            .filter(b => b.kalan <= 30)
            .sort((a, b) => a.kalan - b.kalan);
    });

    giderGrafikVerisi = computed(() => {
        const locale = this.dil.dil() === 'en' ? 'en-US' : 'tr-TR';
        const ayFmt = new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit' });
        const bugun = new Date();

        const aylar = Array.from({ length: 6 }, (_, i) => {
            const d = new Date(bugun.getFullYear(), bugun.getMonth() - (5 - i), 1);
            const anahtar = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            return { anahtar, etiket: ayFmt.format(d) };
        });

        const topla = (liste: { tarih: string; tutar: number }[], ay: string) =>
            liste.filter(x => x.tarih?.startsWith(ay)).reduce((t, x) => t + x.tutar, 0);

        const yemVerisi = this.yemler().map(y => ({ tarih: y.tarih, tutar: Number(y.toplamFiyat ?? 0) }));
        const ilacVerisi = this.ilaclar().map(i => ({ tarih: i.tarih, tutar: Number(i.fiyat ?? 0) }));
        const bakimVerisi = this.bakimlar().map(b => ({ tarih: b.tarih, tutar: Number(b.fiyat ?? 0) }));

        return {
            labels: aylar.map(a => a.etiket),
            datasets: [
                {
                    label: this.dil.dil() === 'en' ? 'Feed' : 'Yem',
                    backgroundColor: '#22c55e',
                    data: aylar.map(a => topla(yemVerisi, a.anahtar))
                },
                {
                    label: this.dil.dil() === 'en' ? 'Medicine' : 'İlaç',
                    backgroundColor: '#f97316',
                    data: aylar.map(a => topla(ilacVerisi, a.anahtar))
                },
                {
                    label: this.dil.dil() === 'en' ? 'Maintenance' : 'Bakım',
                    backgroundColor: '#3b82f6',
                    data: aylar.map(a => topla(bakimVerisi, a.anahtar))
                }
            ]
        };
    });

    hasatGrafikVerisi = computed(() => {
        const grup = new Map<string, number>();
        for (const h of this.hasatlar()) {
            const tur = h.urunTuru || '-';
            grup.set(tur, (grup.get(tur) ?? 0) + Number(h.balyaSayisi ?? 0));
        }

        return {
            labels: Array.from(grup.keys()),
            datasets: [
                {
                    data: Array.from(grup.values()),
                    backgroundColor: ['#22c55e', '#eab308', '#3b82f6', '#f97316', '#a855f7']
                }
            ]
        };
    });

    ngOnInit() {
        forkJoin({
            tarlalar: this.api.listele<Tarla>('tarlalar'),
            ekimler: this.api.listele<Ekim>('ekimler'),
            hayvanlar: this.api.listele<Hayvan>('hayvanlar'),
            asilar: this.api.listele<Asi>('asilar'),
            belgeler: this.api.listele<Belge>('belgeler'),
            araclar: this.api.listele<Arac>('araclar'),
            bakimlar: this.api.listele<BakimOzet>('bakimlar').pipe(catchError(() => of([]))),
            yemler: this.api.listele<YemOzet>('yemkayitlari').pipe(catchError(() => of([]))),
            ilaclar: this.api.listele<IlacOzet>('ilaclar').pipe(catchError(() => of([]))),
            hasatlar: this.api.listele<HasatOzet>('hasatlar').pipe(catchError(() => of([])))
        }).subscribe(veri => {
            this.tarlalar.set(veri.tarlalar);
            this.ekimler.set(veri.ekimler);
            this.hayvanlar.set(veri.hayvanlar);
            this.asilar.set(veri.asilar);
            this.belgeler.set(veri.belgeler);
            this.araclar.set(veri.araclar);
            this.bakimlar.set(veri.bakimlar);
            this.yemler.set(veri.yemler);
            this.ilaclar.set(veri.ilaclar);
            this.hasatlar.set(veri.hasatlar);
        });
    }
}