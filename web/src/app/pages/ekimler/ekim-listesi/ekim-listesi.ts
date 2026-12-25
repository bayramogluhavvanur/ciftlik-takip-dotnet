import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ApiService } from '../../../api.service';
import { Ekim, Tarla } from '../../../models';
import { tarihYaz } from '../../../tarih';
import { CevirPipe } from '../../../cevir.pipe';
import { DilService } from '../../../dil.service';

@Component({
    selector: 'app-ekim-listesi',
    standalone: true,
    imports: [
        ReactiveFormsModule,
        TableModule,
        ButtonModule,
        DialogModule,
        InputTextModule,
        SelectModule,
        MessageModule,
        ToastModule,
        ConfirmDialogModule,
        CevirPipe
    ],
    providers: [MessageService, ConfirmationService],
    templateUrl: './ekim-listesi.html' // Dosya adın ekim-listesi.component.html ise onu yaz
})
export class EkimListesi implements OnInit {
    private api = inject(ApiService);
    private fb = inject(FormBuilder);
    private mesaj = inject(MessageService);
    private onay = inject(ConfirmationService);
    private dil = inject(DilService);
    readonly urunler = ['Buğday(çeşidi sonradan yazılacak)', 'Yulaf', 'Arpa', 'Yonca', 'Diğer'];
    readonly tarihYaz = tarihYaz;

    ekimler = signal<Ekim[]>([]);
    tarlalar = signal<Tarla[]>([]);
    seciliYil = signal<number | null>(null);
    yukleniyor = signal(false);
    dialogAcik = signal(false);
    duzenlenenId: number | null = null;

    yillar = computed(() =>
        [...new Set(this.ekimler().map(e => Number(e.ekimTarihi.slice(0, 4))))].sort((a, b) => b - a)
    );

    gorunenler = computed(() => {
        const yil = this.seciliYil();
        return yil === null
            ? this.ekimler()
            : this.ekimler().filter(e => e.ekimTarihi.startsWith(String(yil)));
    });

    form = this.fb.nonNullable.group({
        tarlaId: [null as number | null, Validators.required],
        urun: ['Yonca', Validators.required],
        ekimTarihi: ['', Validators.required],
        tahminiBicimTarihi: ['']
    });

    ngOnInit() {
        this.api.listele<Tarla>('tarlalar').subscribe(l => this.tarlalar.set(l));
        this.yukle();
    }

    yukle() {
        this.yukleniyor.set(true);
        this.api.listele<Ekim>('ekimler').subscribe({
            next: (liste) => {
                this.ekimler.set(liste);
                this.yukleniyor.set(false);
            },
            error: () => this.yukleniyor.set(false)
        });
    }

    yeni() {
        this.duzenlenenId = null;
        this.form.reset({ tarlaId: null, urun: 'Yonca', ekimTarihi: '', tahminiBicimTarihi: '' });
        this.dialogAcik.set(true);
    }

    duzenle(e: Ekim) {
        this.duzenlenenId = e.id;
        this.form.reset({
            tarlaId: e.tarlaId,
            urun: e.urun,
            ekimTarihi: e.ekimTarihi,
            tahminiBicimTarihi: e.tahminiBicimTarihi ?? ''
        });
        this.dialogAcik.set(true);
    }

    kaydet() {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        const v = this.form.getRawValue();
        const veri = {
            tarlaId: v.tarlaId,
            urun: v.urun,
            ekimTarihi: v.ekimTarihi,
            tahminiBicimTarihi: v.tahminiBicimTarihi || null
        };

        const istek =
            this.duzenlenenId === null
                ? this.api.ekle('ekimler', veri)
                : this.api.guncelle('ekimler', this.duzenlenenId, { id: this.duzenlenenId, ...veri });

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

    sil(e: Ekim) {
        this.onay.confirm({
            message: 'Bu ekim kaydı silinsin mi? Bağlı hasat kayıtları da silinir.',
            header: 'Silme Onayı',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Evet, Sil',
            rejectLabel: 'Vazgeç',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.api.sil('ekimler', e.id).subscribe(() => {
                   this.mesaj.add({ severity: 'info', summary: this.dil.cevir('toast.silindi'), detail: this.dil.cevir('toast.kayitSilindi') });
                    this.yukle();
                });
            }
        });
    }
}