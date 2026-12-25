import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CevirPipe } from '../../cevir.pipe';
import { DilService } from '../../dil.service';
import { environment } from '../../../environments/environment';

interface TakvimOlayi {
    baslik: string;
    altBilgi: string;
    tarih: string;
    tur: 'belge' | 'asi' | 'bakim' | 'hasat' | 'islem';
    route: string;
}

interface TakvimHucresi {
    gun: number | null;
    tarihKey: string;
    olaylar: TakvimOlayi[];
    bugunMu: boolean;
}

@Component({
    selector: 'app-takvim',
    standalone: true,
    imports: [CommonModule, ButtonModule, CevirPipe],
    template: `
        <div class="card">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 class="text-2xl font-semibold m-0">{{ ayBasligi() }}</h2>
                <div class="flex gap-2">
                    <p-button icon="pi pi-chevron-left" [outlined]="true" (onClick)="ayDegistir(-1)" />
                    <p-button [label]="'TAKVIM.BUGUN' | cevir" [outlined]="true" (onClick)="buguneGit()" />
                    <p-button icon="pi pi-chevron-right" [outlined]="true" (onClick)="ayDegistir(1)" />
                </div>
            </div>

            <div class="flex flex-wrap gap-4 text-xs mb-3 text-muted-color">
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> {{ 'TAKVIM.BELGE' | cevir }}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> {{ 'TAKVIM.ASI' | cevir }}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> {{ 'TAKVIM.BAKIM' | cevir }}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span> {{ 'TAKVIM.HASAT' | cevir }}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-teal-500"></span> {{ 'TAKVIM.ISLEM' | cevir }}</span>
            </div>

            <div class="grid grid-cols-7 gap-1 text-center font-semibold text-sm text-muted-color mb-2">
                @for (g of gunAdlari(); track g) {
                    <div class="py-1">{{ g }}</div>
                }
            </div>

            <div class="grid grid-cols-7 gap-1">
                @for (h of hucreler(); track $index) {
                    @if (h.gun === null) {
                        <div class="min-h-24 rounded bg-surface-50 dark:bg-surface-800/40"></div>
                    } @else {
                        <div
                            (click)="seciliTarih.set(h.tarihKey)"
                            class="min-h-24 p-2 rounded border border-surface cursor-pointer transition-colors hover:bg-emphasis flex flex-col gap-1"
                            [ngClass]="{
                                'border-primary ring-1 ring-primary': seciliTarih() === h.tarihKey,
                                'bg-primary/5': h.bugunMu
                            }"
                        >
                            <span class="text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full" [ngClass]="{ 'bg-primary text-primary-contrast': h.bugunMu }">
                                {{ h.gun }}
                            </span>

                            @for (o of h.olaylar.slice(0, 2); track o.baslik + o.tarih) {
                                <div class="text-[11px] px-1.5 py-0.5 rounded truncate text-white" [ngClass]="renkSinifi(o.tur)" [title]="o.baslik + ' - ' + o.altBilgi">
                                    {{ o.baslik }}
                                </div>
                            }
                            @if (h.olaylar.length > 2) {
                                <span class="text-[11px] text-muted-color">+{{ h.olaylar.length - 2 }} {{ 'TAKVIM.DAHA' | cevir }}</span>
                            }
                        </div>
                    }
                }
            </div>
        </div>

        @if (seciliTarih()) {
            <div class="card mt-4">
                <h3 class="text-lg font-semibold mb-3">{{ seciliTarih() }} — {{ 'TAKVIM.KAYITLI_OLAYLAR' | cevir }}</h3>
                @if (seciliGunOlaylari().length === 0) {
                    <p class="text-muted-color text-sm m-0">{{ 'TAKVIM.OLAY_YOK' | cevir }}</p>
                } @else {
                    <div class="flex flex-col gap-2">
                        @for (o of seciliGunOlaylari(); track o.baslik + o.altBilgi) {
                            <button type="button" (click)="router.navigate([o.route])" class="w-full text-left p-3 rounded border border-surface hover:bg-emphasis flex items-center justify-between gap-3 cursor-pointer bg-transparent">
                                <div class="flex items-center gap-3">
                                    <span class="w-3 h-3 rounded-full shrink-0" [ngClass]="renkSinifi(o.tur)"></span>
                                    <div>
                                        <div class="font-medium text-sm">{{ o.baslik }}</div>
                                        <div class="text-xs text-muted-color">{{ o.altBilgi }}</div>
                                    </div>
                                </div>
                                <i class="pi pi-arrow-right text-muted-color text-xs"></i>
                            </button>
                        }
                    </div>
                }
            </div>
        }
    `
})
export class Takvim implements OnInit {
    private http = inject(HttpClient);
    router = inject(Router);
    private dil = inject(DilService);

    private bugun = new Date();
    yil = signal(this.bugun.getFullYear());
    ay = signal(this.bugun.getMonth() + 1);
    olaylar = signal<TakvimOlayi[]>([]);
    seciliTarih = signal(this.formatTarih(this.bugun.getFullYear(), this.bugun.getMonth() + 1, this.bugun.getDate()));

    gunAdlari = computed(() => {
        const locale = this.dil.dil() === 'en' ? 'en-US' : 'tr-TR';
        const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
        return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)));
    });

    ayBasligi = computed(() => {
        const locale = this.dil.dil() === 'en' ? 'en-US' : 'tr-TR';
        const ayAdi = new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(this.yil(), this.ay() - 1, 1));
        return `${ayAdi} ${this.yil()}`;
    });

    hucreler = computed<TakvimHucresi[]>(() => {
        const y = this.yil();
        const a = this.ay();
        const ilkGun = new Date(y, a - 1, 1);
        const baslangicBosluk = (ilkGun.getDay() + 6) % 7;
        const toplamGun = new Date(y, a, 0).getDate();
        const bugunKey = this.formatTarih(this.bugun.getFullYear(), this.bugun.getMonth() + 1, this.bugun.getDate());

        const liste: TakvimHucresi[] = [];
        for (let i = 0; i < baslangicBosluk; i++) {
            liste.push({ gun: null, tarihKey: '', olaylar: [], bugunMu: false });
        }
        for (let g = 1; g <= toplamGun; g++) {
            const key = this.formatTarih(y, a, g);
            liste.push({
                gun: g,
                tarihKey: key,
                olaylar: this.olaylar().filter((o) => o.tarih === key),
                bugunMu: key === bugunKey
            });
        }
        return liste;
    });

    seciliGunOlaylari = computed(() => this.olaylar().filter((o) => o.tarih === this.seciliTarih()));

    ngOnInit() {
        this.yukle();
    }

    yukle() {
        this.http.get<TakvimOlayi[]>(`${environment.apiUrl}/bildirimler/takvim?yil=${this.yil()}&ay=${this.ay()}`).subscribe({
            next: (veri) => this.olaylar.set(veri ?? []),
            error: () => this.olaylar.set([])
        });
    }

    ayDegistir(fark: number) {
        let yeniAy = this.ay() + fark;
        let yeniYil = this.yil();
        if (yeniAy < 1) {
            yeniAy = 12;
            yeniYil--;
        } else if (yeniAy > 12) {
            yeniAy = 1;
            yeniYil++;
        }
        this.yil.set(yeniYil);
        this.ay.set(yeniAy);
        this.yukle();
    }

    buguneGit() {
        this.yil.set(this.bugun.getFullYear());
        this.ay.set(this.bugun.getMonth() + 1);
        this.seciliTarih.set(this.formatTarih(this.bugun.getFullYear(), this.bugun.getMonth() + 1, this.bugun.getDate()));
        this.yukle();
    }

    renkSinifi(tur: string) {
        if (tur === 'belge') return 'bg-amber-500';
        if (tur === 'asi') return 'bg-emerald-500';
        if (tur === 'bakim') return 'bg-blue-500';
        if (tur === 'hasat') return 'bg-purple-500';
         return 'bg-teal-500';
    }

    private formatTarih(y: number, a: number, g: number) {
        return `${y}-${String(a).padStart(2, '0')}-${String(g).padStart(2, '0')}`;
    }
}
