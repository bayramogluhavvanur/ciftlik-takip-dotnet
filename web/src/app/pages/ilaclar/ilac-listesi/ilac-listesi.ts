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
import { Hayvan, Ilac } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-ilac-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputNumberModule, SelectModule, TextareaModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './ilac-listesi.html'
})
export class IlacListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly tarihYaz = tarihYaz;

    ilaclar = signal<Ilac[]>([]);
    hayvanlar = signal<Hayvan[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    hayvanSecenekleri = computed(() => [
        { id: null, etiket: 'Tüm Sürü' },
        ...this.hayvanlar().map(h => ({ id: h.id, etiket: `${h.kupeNo || '-'} (${h.isim || 'İsimsiz'})` }))
    ]);

    form = this.fb.nonNullable.group({
        hayvanId: [null as number | null],
        ilacAdi: ['', Validators.required],
        tarih: ['', Validators.required],
        fiyat: [0, [Validators.required, Validators.min(0)]],
        notlar: ['']
    });

    ngOnInit() {
        this.api.listele<Hayvan>('hayvanlar').subscribe(l => this.hayvanlar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Ilac>('ilaclar').subscribe({
            next: (l) => { this.ilaclar.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ hayvanId: null, ilacAdi: '', tarih: '', fiyat: 0, notlar: '' });
        this.dialogAcik.set(true);
    }

    duzenle(i: Ilac) {
        this.duzenlenenId = i.id;
        this.form.reset({
            hayvanId: i.hayvanId,
            ilacAdi: i.ilacAdi,
            tarih: i.tarih,
            fiyat: i.fiyat,
            notlar: i.notlar ?? ''
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = { ...v, notlar: v.notlar || null };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('ilaclar', veri)
            : this.api.guncelle('ilaclar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(i: Ilac) {
        this.onay.confirm({
            message: `"${i.ilacAdi}" ilacı silinsin mi?`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('ilaclar', i.id).subscribe(() => this.yukle())
        });
    }
    disaAktar() {
        const basliklar = ['ID', 'Hayvan', 'İlaç Adı', 'Tarih', 'Fiyat', 'Notlar'];
        const satirlar = this.ilaclar().map(i => [
            i.id,
            i.hayvanId ? `${i.hayvanId}` : '-',
            i.ilacAdi,
            i.tarih,
            i.fiyat,
            i.notlar || '-'
        ]);
        csvIndir('ilaclar.csv', basliklar, satirlar);
    }
}