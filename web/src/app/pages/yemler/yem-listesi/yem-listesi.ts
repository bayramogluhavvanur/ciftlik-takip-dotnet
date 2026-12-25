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
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Hayvan, YemKaydi } from '../../../models';
import { CevirPipe } from '../../../cevir.pipe';
import { tarihYaz } from '../../../tarih';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-yem-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputNumberModule, SelectModule, TagModule, TextareaModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './yem-listesi.html'
})
export class YemListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly tarihYaz = tarihYaz;
    readonly islemler = ['Alındı', 'Verildi'];

    yemler = signal<YemKaydi[]>([]);
    hayvanlar = signal<Hayvan[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    hayvanSecenekleri = computed(() => [
        { id: null, etiket: 'Tüm Sürü' },
        ...this.hayvanlar().map(h => ({ id: h.id, etiket: `${h.kupeNo || '-'} (${h.isim || 'İsimsiz'})` }))
    ]);

    form = this.fb.nonNullable.group({
        islem: ['Verildi', Validators.required],
        tarih: ['', Validators.required],
        yemTuru: ['', Validators.required],
        miktarKg: [0, [Validators.required, Validators.min(0)]],
        toplamFiyat: [null as number | null],
        hayvanId: [null as number | null],
        notlar: ['']
    });

    ngOnInit() {
        this.api.listele<Hayvan>('hayvanlar').subscribe(l => this.hayvanlar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<YemKaydi>('yemkayitlari').subscribe({
            next: (l) => { this.yemler.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ islem: 'Verildi', tarih: '', yemTuru: '', miktarKg: 0, toplamFiyat: null, hayvanId: null, notlar: '' });
        this.dialogAcik.set(true);
    }

    duzenle(y: YemKaydi) {
        this.duzenlenenId = y.id;
        this.form.reset({
            islem: y.islem,
            tarih: y.tarih,
            yemTuru: y.yemTuru,
            miktarKg: y.miktarKg,
            toplamFiyat: y.toplamFiyat,
            hayvanId: y.hayvanId,
            notlar: y.notlar ?? ''
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = { ...v, notlar: v.notlar || null };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('yemkayitlari', veri)
            : this.api.guncelle('yemkayitlari', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(y: YemKaydi) {
        this.onay.confirm({
            message: 'Bu yem kaydı silinsin mi?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('yemkayitlari', y.id).subscribe(() => this.yukle())
        });
    }
    disaAktar() {
        const basliklar = ['ID', 'İşlem', 'Tarih', 'Yem Türü', 'Miktar (kg)', 'Toplam Fiyat', 'Hayvan', 'Notlar'];
        const satirlar = this.yemler().map(y => [
            y.id,
            y.islem,
            y.tarih,
            y.yemTuru,
            y.miktarKg,
            y.toplamFiyat,
            y.hayvanId ? `${y.hayvanId}` : '-',
            y.notlar || '-'
        ]);
        csvIndir('yemler.csv', basliklar, satirlar);
    }
}