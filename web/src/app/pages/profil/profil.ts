import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../auth.service';
import { CevirPipe } from '../../cevir.pipe';

@Component({
    selector: 'app-profil',
    standalone: true,
    imports: [FormsModule, ButtonModule, InputTextModule, MessageModule, CevirPipe],
    template: `
        <div class="card max-w-xl">
            <h2 class="text-2xl font-semibold mb-4">Profil Bilgileri</h2>

            @if (basari()) {
                <p-message severity="success" [text]="basari()" styleClass="w-full mb-4" />
            }
            @if (hata()) {
                <p-message severity="error" [text]="hata()" styleClass="w-full mb-4" />
            }

            <form (ngSubmit)="kaydet()" class="flex flex-col gap-4">
                <div>
                    <label class="block mb-2 font-medium">Kullanıcı Adı</label>
                    <input pInputText [value]="kullaniciAdi()" disabled class="w-full" />
                </div>

                <div>
                    <label for="email" class="block mb-2 font-medium">E-posta</label>
                    <input pInputText id="email" name="email" type="email" [(ngModel)]="email" class="w-full" required />
                </div>

                <div>
                    <label for="telefon" class="block mb-2 font-medium">Telefon</label>
                    <input pInputText id="telefon" name="telefon" type="text" [(ngModel)]="telefon" class="w-full" />
                </div>

                <p-button type="submit" label="Kaydet" icon="pi pi-check" [loading]="yukleniyor()" />
            </form>
        </div>
    `
})
export class Profil implements OnInit {
    private auth = inject(AuthService);

    kullaniciAdi = signal('');
    email = '';
    telefon = '';
    yukleniyor = signal(false);
    basari = signal('');
    hata = signal('');

    ngOnInit() {
        this.auth.profilGetir().subscribe({
            next: (veri) => {
                this.kullaniciAdi.set(veri.kullaniciAdi ?? '');
                this.email = veri.email ?? '';
                this.telefon = veri.telefon ?? '';
            },
            error: () => this.hata.set('Profil bilgileri yüklenemedi.')
        });
    }

    kaydet() {
        this.basari.set('');
        this.hata.set('');
        this.yukleniyor.set(true);

        this.auth.profilGuncelle({ email: this.email, telefon: this.telefon }).subscribe({
            next: (res) => {
                this.basari.set(res.mesaj || 'Profil güncellendi.');
                this.yukleniyor.set(false);
            },
            error: (err) => {
                const liste = err?.error?.hatalar;
                this.hata.set(Array.isArray(liste) ? liste.join(' ') : 'Güncelleme başarısız.');
                this.yukleniyor.set(false);
            }
        });
    }
}