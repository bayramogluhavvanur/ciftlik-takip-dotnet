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
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Ekim, Hasat } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';
import { csvIndir } from '../../../csv';

@Component({
    selector: 'app-hasat-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputNumberModule, SelectModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './hasat-listesi.html'
})
export class HasatListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly urunTurleri = ['Ot', 'Saman', 'Yonca', 'Arpa', 'Buğday'];
    readonly tarihYaz = tarihYaz;

    hasatlar = signal<Hasat[]>([]);
    ekimler = signal<Ekim[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    ekimSecenekleri = computed(() =>
        this.ekimler().map(e => ({ id: e.id, etiket: `${e.tarla?.isim ?? ''} - ${e.urun} (${tarihYaz(e.ekimTarihi)})` }))
    );

    toplamBalya = computed(() =>
        this.hasatlar().reduce((t, h) => t + h.balyaSayisi, 0)
    );

    form = this.fb.nonNullable.group({
        ekimId: [null as number | null, Validators.required],
        bicimTarihi: ['', Validators.required],
        urunTuru: ['Yonca', Validators.required],
        balyaSayisi: [0, [Validators.required, Validators.min(0)]]
    });

    ngOnInit() {
        this.api.listele<Ekim>('ekimler').subscribe(l => this.ekimler.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Hasat>('hasatlar').subscribe({
            next: (l) => { this.hasatlar.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ ekimId: null, bicimTarihi: '', urunTuru: 'Yonca', balyaSayisi: 0 });
        this.dialogAcik.set(true);
    }

    duzenle(h: Hasat) {
        this.duzenlenenId = h.id;
        this.form.reset({
            ekimId: h.ekimId,
            bicimTarihi: h.bicimTarihi,
            urunTuru: h.urunTuru,
            balyaSayisi: h.balyaSayisi
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const veri = this.form.getRawValue();
        const istek = this.duzenlenenId === null
            ? this.api.ekle('hasatlar', veri)
            : this.api.guncelle('hasatlar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(h: Hasat) {
        this.onay.confirm({
            message: 'Bu hasat kaydı silinsin mi?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('hasatlar', h.id).subscribe(() => this.yukle())
        });
    }
    disaAktar() {
        const basliklar = ['ID', 'Ekim', 'Bicim Tarihi', 'Ürün Türü', 'Balya Sayısı'];
        const satirlar = this.hasatlar().map(h => [
            h.id,
            h.ekim ? `${h.ekim.tarla?.isim ?? ''} - ${h.ekim.urun} (${tarihYaz(h.ekim.ekimTarihi)})` : '-',
            h.bicimTarihi,
            h.urunTuru,
            h.balyaSayisi
        ]);
        csvIndir('hasatlar.csv', basliklar, satirlar);
    }
}