import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Arac, Bakim } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-bakim-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputNumberModule, SelectModule, TextareaModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './bakim-listesi.html'
})
export class BakimListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly tarihYaz = tarihYaz;

    bakimlar = signal<Bakim[]>([]);
    araclar = signal<Arac[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    aracSecenekleri = computed(() =>
        this.araclar().map(a => ({ id: a.id, etiket: `${a.marka} ${a.modelAdi} (${a.plaka || '-'})` }))
    );

    form = this.fb.nonNullable.group({
        aracId: [null as number | null, Validators.required],
        bakimTuru: ['', Validators.required],
        tarih: ['', Validators.required],
        kmVeyaSaat: [null as number | null],
        sonrakiBakimTarihi: [''],
        sonrakiBakimKm: [null as number | null],
        fiyat: [0, [Validators.required, Validators.min(0)]],
        notlar: ['']
    });

    ngOnInit() {
        this.api.listele<Arac>('araclar').subscribe(l => this.araclar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Bakim>('bakimlar').subscribe({
            next: (l) => { this.bakimlar.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ aracId: null, bakimTuru: '', tarih: '', kmVeyaSaat: null, sonrakiBakimTarihi: '', sonrakiBakimKm: null, fiyat: 0, notlar: '' });
        this.dialogAcik.set(true);
    }

    duzenle(b: Bakim) {
        this.duzenlenenId = b.id;
        this.form.reset({
            aracId: b.aracId,
            bakimTuru: b.bakimTuru,
            tarih: b.tarih,
            kmVeyaSaat: b.kmVeyaSaat,
            sonrakiBakimTarihi: b.sonrakiBakimTarihi ?? '',
            sonrakiBakimKm: b.sonrakiBakimKm,
            fiyat: b.fiyat,
            notlar: b.notlar ?? ''
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = {
            ...v,
            sonrakiBakimTarihi: v.sonrakiBakimTarihi || null,
            notlar: v.notlar || null
        };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('bakimlar', veri)
            : this.api.guncelle('bakimlar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(b: Bakim) {
        this.onay.confirm({
            message: `"${b.bakimTuru}" bakımı silinsin mi?`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('bakimlar', b.id).subscribe(() => this.yukle())
        });
    }
disaAktar() {
    const basliklar = ['Araç', 'Bakım Türü', 'Tarih', 'Km / Saat', 'Sonraki Bakım Tarihi', 'Sonraki Bakım Km', 'Fiyat (TL)', 'Notlar'];
    const satirlar = this.bakimlar().map((b) => [
        b.arac ? `${b.arac.marka} ${b.arac.modelAdi}` : '-',
        b.bakimTuru,
        b.tarih,
        b.kmVeyaSaat,
        b.sonrakiBakimTarihi,
        b.sonrakiBakimKm,
        b.fiyat,
        b.notlar
    ]);
    csvIndir('bakimlar.csv', basliklar, satirlar);
}
}