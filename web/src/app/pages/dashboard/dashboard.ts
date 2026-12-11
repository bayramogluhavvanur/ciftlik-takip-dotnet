import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../api.service';
import { CevirPipe } from '../../cevir.pipe';
import { Arac, Asi, Belge, Ekim, Hayvan, Tarla } from '../../models';
import { tarihYaz } from '../../tarih';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [RouterLink, TableModule, TagModule, ButtonModule, CevirPipe],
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
                                <td><p-tag [value]="a.durum" severity="warn" /></td>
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
    readonly tarihYaz = tarihYaz;

    tarlalar = signal<Tarla[]>([]);
    ekimler = signal<Ekim[]>([]);
    hayvanlar = signal<Hayvan[]>([]);
    asilar = signal<Asi[]>([]);
    belgeler = signal<Belge[]>([]);
    araclar = signal<Arac[]>([]);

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

    ngOnInit() {
        forkJoin({
            tarlalar: this.api.listele<Tarla>('tarlalar'),
            ekimler: this.api.listele<Ekim>('ekimler'),
            hayvanlar: this.api.listele<Hayvan>('hayvanlar'),
            asilar: this.api.listele<Asi>('asilar'),
            belgeler: this.api.listele<Belge>('belgeler'),
            araclar: this.api.listele<Arac>('araclar')
        }).subscribe(veri => {
            this.tarlalar.set(veri.tarlalar);
            this.ekimler.set(veri.ekimler);
            this.hayvanlar.set(veri.hayvanlar);
            this.asilar.set(veri.asilar);
            this.belgeler.set(veri.belgeler);
            this.araclar.set(veri.araclar);
        });
    }
}