import { Component, OnInit, inject, signal } from '@angular/core';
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
import { Hayvan } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-hayvan-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, SelectModule, TagModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './hayvan-listesi.html'
})
export class HayvanListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly tarihYaz = tarihYaz;
    readonly cinsiyetler = [{ label: 'Dişi', value: 'disi' }, { label: 'Erkek', value: 'erkek' }];
    readonly durumlar = ['Sürüde', 'Satıldı', 'Öldü'];

    hayvanlar = signal<Hayvan[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    form = this.fb.nonNullable.group({
        kupeNo: [''],
        isim: [''],
        cins: [''],
        cinsiyet: ['disi', Validators.required],
        dogumTarihi: [''],
        durum: ['Sürüde', Validators.required]
    });

    ngOnInit() { this.yukle(); }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Hayvan>('hayvanlar').subscribe({
            next: (l) => { this.hayvanlar.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ kupeNo: '', isim: '', cins: '', cinsiyet: 'disi', dogumTarihi: '', durum: 'Sürüde' });
        this.dialogAcik.set(true);
    }

    duzenle(h: Hayvan) {
        this.duzenlenenId = h.id;
        this.form.reset({
            kupeNo: h.kupeNo ?? '',
            isim: h.isim ?? '',
            cins: h.cins ?? '',
            cinsiyet: h.cinsiyet,
            dogumTarihi: h.dogumTarihi ?? '',
            durum: h.durum
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = {
            kupeNo: v.kupeNo || null,
            isim: v.isim || null,
            cins: v.cins || null,
            cinsiyet: v.cinsiyet,
            dogumTarihi: v.dogumTarihi || null,
            durum: v.durum
        };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('hayvanlar', veri)
            : this.api.guncelle('hayvanlar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(h: Hayvan) {
        this.onay.confirm({
            message: `"${h.isim || h.kupeNo || 'Bu hayvan'}" silinsin mi?`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('hayvanlar', h.id).subscribe(() => this.yukle())
        });
    }

    disaAktar() {
    const basliklar = ['Küpe No', 'İsim', 'Cins', 'Cinsiyet', 'Doğum Tarihi', 'Durum'];
    const satirlar = this.hayvanlar().map((h) => [
        h.kupeNo,
        h.isim,
        h.cins,
        h.cinsiyet,
        h.dogumTarihi,
        h.durum
    ]);
    csvIndir('hayvanlar.csv', basliklar, satirlar);
}
}