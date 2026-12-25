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
import { Asi, Hayvan } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-asi-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, SelectModule, TagModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './asi-listesi.html'
})
export class AsiListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly tarihYaz = tarihYaz;
    readonly durumlar = ['Oldu', 'Olacak'];

    asilar = signal<Asi[]>([]);
    hayvanlar = signal<Hayvan[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    hayvanSecenekleri = computed(() =>
        this.hayvanlar().map(h => ({ id: h.id, etiket: `${h.kupeNo || '-'} (${h.isim || 'İsimsiz'})` }))
    );

    form = this.fb.nonNullable.group({
        hayvanId: [null as number | null, Validators.required],
        asiAdi: ['', Validators.required],
        durum: ['Oldu', Validators.required],
        tarih: ['', Validators.required],
        sonrakiAsiTarihi: ['']
    });

    ngOnInit() {
        this.api.listele<Hayvan>('hayvanlar').subscribe(l => this.hayvanlar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Asi>('asilar').subscribe({
            next: (l) => { this.asilar.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ hayvanId: null, asiAdi: '', durum: 'Oldu', tarih: '', sonrakiAsiTarihi: '' });
        this.dialogAcik.set(true);
    }

    duzenle(a: Asi) {
        this.duzenlenenId = a.id;
        this.form.reset({
            hayvanId: a.hayvanId,
            asiAdi: a.asiAdi,
            durum: a.durum,
            tarih: a.tarih,
            sonrakiAsiTarihi: a.sonrakiAsiTarihi ?? ''
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = {
            hayvanId: v.hayvanId,
            asiAdi: v.asiAdi,
            durum: v.durum,
            tarih: v.tarih,
            sonrakiAsiTarihi: v.sonrakiAsiTarihi || null
        };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('asilar', veri)
            : this.api.guncelle('asilar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(a: Asi) {
        this.onay.confirm({
            message: `"${a.asiAdi}" aşısı silinsin mi?`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('asilar', a.id).subscribe(() => this.yukle())
        });
    }
    disaAktar() {
        const basliklar = ['ID', 'Hayvan ID', 'Hayvan Kupe No', 'Hayvan İsim', 'Aşı Adı', 'Durum', 'Tarih', 'Sonraki Aşı Tarihi'];
        const satirlar = this.asilar().map(a => [
            a.id,
            a.hayvanId,
            this.hayvanlar().find(h => h.id === a.hayvanId)?.kupeNo ?? '',
            this.hayvanlar().find(h => h.id === a.hayvanId)?.isim ?? '',
            a.asiAdi,
            a.durum,
            a.tarih,
            a.sonrakiAsiTarihi ?? ''
        ]);
        csvIndir('asilar.csv', basliklar, satirlar);
    }
}