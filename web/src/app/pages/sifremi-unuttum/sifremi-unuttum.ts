import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../auth.service';
import { CevirPipe } from '../../cevir.pipe';

@Component({
    selector: 'app-sifremi-unuttum',
    standalone: true,
    imports: [FormsModule, RouterLink, ButtonModule, InputTextModule, MessageModule, CevirPipe],
    template: `
        <div class="min-h-screen flex items-center justify-center p-4">
            <div class="card w-full max-w-md">
                <h2 class="text-2xl font-semibold mb-2">{{ 'SIFREMI_UNUTTUM.BASLIK' | cevir }}</h2>
                <p class="text-muted-color mb-4">{{ 'SIFREMI_UNUTTUM.ACIKLAMA' | cevir }}</p>

                @if (basari()) {
                    <p-message severity="success" [text]="basari() | cevir" styleClass="w-full mb-4" />
                }
                @if (hata()) {
                    <p-message severity="error" [text]="hata() | cevir" styleClass="w-full mb-4" />
                }

                <form (ngSubmit)="gonder()" class="flex flex-col gap-4">
                    <div>
                        <label for="email" class="block mb-2 font-medium">{{ 'SIFREMI_UNUTTUM.EPOSTA' | cevir }}</label>
                        <input pInputText id="email" name="email" type="email" [(ngModel)]="email" class="w-full" required />
                    </div>

                    <p-button type="submit" [label]="'SIFREMI_UNUTTUM.LINK_GONDER' | cevir" [loading]="yukleniyor()" styleClass="w-full" />
                    <a routerLink="/giris" class="text-center text-sm text-primary hover:underline">{{ 'SIFREMI_UNUTTUM.GIRIS_YAP' | cevir }}</a>
                </form>
            </div>
        </div>
    `
})
export class SifremiUnuttum {
    private auth = inject(AuthService);

    email = '';
    yukleniyor = signal(false);
    basari = signal('');
    hata = signal('');

    gonder() {
        this.basari.set('');
        this.hata.set('');
        this.yukleniyor.set(true);

        this.auth.sifremiUnuttum(this.email).subscribe({
            next: () => {
                this.basari.set('SIFREMI_UNUTTUM.BASARI_MESAJ');
                this.yukleniyor.set(false);
            },
            error: () => {
                this.hata.set('SIFREMI_UNUTTUM.HATA_MESAJ');
                this.yukleniyor.set(false);
            }
        });
    }
}