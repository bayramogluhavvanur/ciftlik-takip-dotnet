import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Arac, Belge } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-belge-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, SelectModule, TagModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './belge-listesi.html'
})
export class BelgeListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly tarihYaz = tarihYaz;
    readonly belgeTurleri = ['Muayene', 'Sigorta', 'Kasko'];

    belgeler = signal<Belge[]>([]);
    araclar = signal<Arac[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    aracSecenekleri = computed(() =>
        this.araclar().map(a => ({ id: a.id, etiket: `${a.marka} ${a.modelAdi} (${a.plaka || '-'})` }))
    );

    form = this.fb.nonNullable.group({
        aracId: [null as number | null, Validators.required],
        belgeTuru: ['Muayene', Validators.required],
        bitisTarihi: ['', Validators.required]
    });

    ngOnInit() {
        this.api.listele<Arac>('araclar').subscribe(l => this.araclar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Belge>('belgeler').subscribe({
            next: (l) => { this.belgeler.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    kalanGun(bitisTarihi: string): number {
        const bugun = new Date();
        bugun.setHours(0, 0, 0, 0);
        const bitis = new Date(bitisTarihi);
        return Math.ceil((bitis.getTime() - bugun.getTime()) / (1000 * 60 * 60 * 24));
    }

    rozetMetni(bitisTarihi: string): string {
        const gun = this.kalanGun(bitisTarihi);
        if (gun < 0) return `${Math.abs(gun)} gün geçti`;
        if (gun === 0) return 'Bugün son gün';
        return `${gun} gün kaldı`;
    }

    rozetRengi(bitisTarihi: string): 'success' | 'warn' | 'danger' {
        const gun = this.kalanGun(bitisTarihi);
        if (gun <= 0) return 'danger';
        if (gun <= 30) return 'warn';
        return 'success';
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ aracId: null, belgeTuru: 'Muayene', bitisTarihi: '' });
        this.dialogAcik.set(true);
    }

    duzenle(b: Belge) {
        this.duzenlenenId = b.id;
        this.form.reset({ aracId: b.aracId, belgeTuru: b.belgeTuru, bitisTarihi: b.bitisTarihi });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const veri = this.form.getRawValue();
        const istek = this.duzenlenenId === null
            ? this.api.ekle('belgeler', veri)
            : this.api.guncelle('belgeler', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(b: Belge) {
        this.onay.confirm({
            message: `"${b.belgeTuru}" belgesi silinsin mi?`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('belgeler', b.id).subscribe(() => this.yukle())
        });
    }
    disaAktar() {
        const basliklar = ['ID', 'Araç', 'Belge Türü', 'Bitiş Tarihi', 'Kalan Gün'];
        const satirlar = this.belgeler().map(b => [
            b.id,
            b.arac ? `${b.arac.marka} ${b.arac.modelAdi} (${b.arac.plaka || '-'})` : '-',
            b.belgeTuru,
            b.bitisTarihi,
            this.kalanGun(b.bitisTarihi)
        ]);
        csvIndir('belgeler.csv', basliklar, satirlar);
    }
}