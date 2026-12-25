import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../auth.service';
import { CevirPipe } from '../../cevir.pipe';

@Component({
    selector: 'app-sifre-sifirla',
    standalone: true,
    imports: [FormsModule, RouterLink, ButtonModule, MessageModule, PasswordModule, CevirPipe],
    template: `
        <div class="min-h-screen flex items-center justify-center p-4">
            <div class="card w-full max-w-md">
                <h2 class="text-2xl font-semibold mb-4">{{ 'SIFRE_SIFIRLA.BASLIK' | cevir }}</h2>

                @if (basari()) {
                    <p-message severity="success" [text]="basari() | cevir" styleClass="w-full mb-4" />
                }
                @if (hata()) {
                    <p-message severity="error" [text]="hata() | cevir" styleClass="w-full mb-4" />
                }

                <form (ngSubmit)="guncelle()" class="flex flex-col gap-4">
                    <div>
                        <label for="yeniSifre" class="block mb-2 font-medium">{{ 'SIFRE_SIFIRLA.YENI_SIFRE' | cevir }}</label>
                        <p-password
                            inputId="yeniSifre"
                            name="yeniSifre"
                            [(ngModel)]="yeniSifre"
                            [toggleMask]="true"
                            [feedback]="false"
                            styleClass="w-full"
                            inputStyleClass="w-full"
                            required
                        />
                    </div>

                    <p-button type="submit" [label]="'SIFRE_SIFIRLA.GUNCELLE' | cevir" [loading]="yukleniyor()" styleClass="w-full" />
                    <a routerLink="/giris" class="text-center text-sm text-primary hover:underline">{{ 'SIFRE_SIFIRLA.GIRIS_YAP' | cevir }}</a>
                </form>
            </div>
        </div>
    `
})
export class SifreSifirla implements OnInit {
    private route = inject(ActivatedRoute);
    private auth = inject(AuthService);

    email = '';
    token = '';
    yeniSifre = '';
    yukleniyor = signal(false);
    basari = signal('');
    hata = signal('');

    ngOnInit() {
        this.email = this.route.snapshot.queryParamMap.get('email') ?? '';
        this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    }

    guncelle() {
        this.basari.set('');
        this.hata.set('');

        if (!this.email || !this.token) {
            this.hata.set('SIFRE_SIFIRLA.GECERSIZ_LINK');
            return;
        }

        this.yukleniyor.set(true);
        this.auth.sifreSifirla({
            email: this.email,
            token: this.token,
            yeniSifre: this.yeniSifre
        }).subscribe({
            next: () => {
                this.basari.set('SIFRE_SIFIRLA.BASARI_MESAJ');
                this.yukleniyor.set(false);
            },
            error: (err) => {
                const liste = err?.error?.hatalar;
                this.hata.set(Array.isArray(liste) ? liste.join(' ') : 'SIFRE_SIFIRLA.HATA_MESAJ');
                this.yukleniyor.set(false);
            }
        });
    }
}