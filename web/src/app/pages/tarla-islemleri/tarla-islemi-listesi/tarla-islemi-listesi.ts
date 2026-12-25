import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Tarla, TarlaIslemi } from '../../../models';
import { CevirPipe } from '../../../cevir.pipe';
import { tarihYaz } from '../../../tarih';
import { DilService } from '../../../dil.service';


@Component({
    selector: 'app-tarla-islemi-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, SelectModule, TextareaModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './tarla-islemi-listesi.html'
})
export class TarlaIslemiListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly islemTurleri = ['Gübreleme', 'İlaçlama', 'Sürme', 'Sulama', 'Diğer'];
    readonly tarihYaz = tarihYaz;

    islemler = signal<TarlaIslemi[]>([]);
    tarlalar = signal<Tarla[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    form = this.fb.nonNullable.group({
        tarlaId: [null as number | null, Validators.required],
        islemTuru: ['Gübreleme', Validators.required],
        tarih: ['', Validators.required],
        maddeVeMiktar: [''],
        notlar: ['']
    });

    ngOnInit() {
        this.api.listele<Tarla>('tarlalar').subscribe(l => this.tarlalar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<TarlaIslemi>('tarlaislemleri').subscribe({
            next: (l) => { this.islemler.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ tarlaId: null, islemTuru: 'Gübreleme', tarih: '', maddeVeMiktar: '', notlar: '' });
        this.dialogAcik.set(true);
    }

    duzenle(x: TarlaIslemi) {
        this.duzenlenenId = x.id;
        this.form.reset({
            tarlaId: x.tarlaId,
            islemTuru: x.islemTuru,
            tarih: x.tarih,
            maddeVeMiktar: x.maddeVeMiktar ?? '',
            notlar: x.notlar ?? ''
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = {
            tarlaId: v.tarlaId,
            islemTuru: v.islemTuru,
            tarih: v.tarih,
            maddeVeMiktar: v.maddeVeMiktar || null,
            notlar: v.notlar || null
        };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('tarlaislemleri', veri)
            : this.api.guncelle('tarlaislemleri', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(x: TarlaIslemi) {
        this.onay.confirm({
            message: 'Bu tarla işlemi silinsin mi?',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('tarlaislemleri', x.id).subscribe(() => this.yukle())
        });
    }
}