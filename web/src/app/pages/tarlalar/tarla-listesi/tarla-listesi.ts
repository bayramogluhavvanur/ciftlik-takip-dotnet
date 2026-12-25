import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Tarla } from '../../../models';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';

@Component({
    selector: 'app-tarla-listesi',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        TableModule,
        ButtonModule,
        DialogModule,
        InputTextModule,
        InputNumberModule,
        TextareaModule,
        ToastModule,
        ConfirmDialogModule,
        CevirPipe
    ],
    providers: [MessageService, ConfirmationService],
    templateUrl: './tarla-listesi.html' // Dosya adın tarla-listesi.component.html ise onu yaz
})
export class TarlaListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    tarlalar = signal<Tarla[]>([]);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    form = this.fb.nonNullable.group({
        isim: ['', Validators.required],
        donum: [null as number | null],
        notlar: ['']
    });

    ngOnInit() {
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Tarla>('tarlalar').subscribe({
            next: (liste) => {
                this.tarlalar.set(liste);
                this.yukleniyor.set(false);
            },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ isim: '', donum: null, notlar: '' });
        this.dialogAcik.set(true);
    }

    duzenle(t: Tarla) {
        this.duzenlenenId = t.id;
        this.form.reset({ isim: t.isim, donum: t.donum, notlar: t.notlar ?? '' });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        const v = this.form.getRawValue();
        const veri = { isim: v.isim, donum: v.donum, notlar: v.notlar || null };

        const istek =
            this.duzenlenenId === null
                ? this.api.ekle('tarlalar', veri)
                : this.api.guncelle('tarlalar', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

        istek.subscribe({
            next: () => {
                this.dialogAcik.set(false);
                this.mesaj.add({ severity: 'success', summary: this.dil.cevir('toast.basarili'), detail: this.dil.cevir('toast.kaydedildi') });
                this.yukle();
            },
            error: () => {
                this.mesaj.add({ severity: 'error', summary: this.dil.cevir('toast.hata'), detail: this.dil.cevir('toast.kayitBasarisiz') });
            }
        });
    }

    sil(t: Tarla) {
        this.onay.confirm({
            message: `"${t.isim}" silinsin mi? Bu tarlaya bağlı ekim kayıtları da silinir.`,
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.api.sil('tarlalar', t.id).subscribe(() => {
                    this.mesaj.add({ severity: 'info', summary: this.dil.cevir('toast.silindi'), detail: this.dil.cevir('toast.kayitSilindi') });
                    this.yukle();
                });
            }
        });
    }
}