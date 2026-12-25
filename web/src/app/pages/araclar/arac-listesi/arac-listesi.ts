import { Component, OnInit, inject, signal } from '@angular/core';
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
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Arac } from '../../../models';
import { CevirPipe } from '../../../cevir.pipe';
import{ DilService } from '../../../dil.service';

@Component({
    selector: 'app-arac-listesi',
    standalone: true,
    imports: [ReactiveFormsModule, TableModule, ButtonModule, DialogModule, InputTextModule, InputNumberModule, SelectModule, TagModule, ToastModule, ConfirmDialogModule, CevirPipe],
    providers: [MessageService, ConfirmationService],
    templateUrl: './arac-listesi.html'
})
export class AracListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);

    readonly turler = [{ label: 'Araba', value: 'araba' }, { label: 'Traktör', value: 'traktor' }];

    araclar = signal<Arac[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    form = this.fb.nonNullable.group({
        tur: ['araba', Validators.required],
        marka: ['', Validators.required],
        modelAdi: ['', Validators.required],
        plaka: [''],
        kmVeyaSaat: [0, [Validators.required, Validators.min(0)]]
    });

    ngOnInit() { this.yukle(); }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Arac>('araclar').subscribe({
            next: (l) => { this.araclar.set(l); this.yukleniyor.set(false); },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ tur: 'araba', marka: '', modelAdi: '', plaka: '', kmVeyaSaat: 0 });
        this.dialogAcik.set(true);
    }

    duzenle(a: Arac) {
        this.duzenlenenId = a.id;
        this.form.reset({
            tur: a.tur,
            marka: a.marka,
            modelAdi: a.modelAdi,
            plaka: a.plaka ?? '',
            kmVeyaSaat: a.kmVeyaSaat
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) { this.form.markAllAsTouched(); return; }
        const v = this.form.getRawValue();
        const veri = { ...v, plaka: v.plaka || null };
        const istek = this.duzenlenenId === null
            ? this.api.ekle('araclar', veri)
            : this.api.guncelle('araclar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') })
        });
    }

    sil(a: Arac) {
        this.onay.confirm({
            message: `"${a.marka} ${a.modelAdi}" silinsin mi? Bağlı bakım ve belge kayıtları da silinir.`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.api.sil('araclar', a.id).subscribe(() => this.yukle())
        });
    }
}