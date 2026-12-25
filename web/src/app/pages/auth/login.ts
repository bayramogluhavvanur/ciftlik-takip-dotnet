import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ReactiveFormsModule, RouterModule, ButtonModule, InputTextModule, PasswordModule, MessageModule],
    template: `
        <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-screen px-4">
            <div class="w-full max-w-md bg-surface-0 dark:bg-surface-900 p-8 rounded-2xl shadow-md">
                <div class="text-center mb-6">
                    <div class="text-surface-900 dark:text-surface-0 text-2xl font-semibold mb-1">Çiftlik Takip</div>
                    <span class="text-muted-color text-sm">Devam etmek için giriş yapın</span>

                </div>

                <form [formGroup]="form" (ngSubmit)="giris()" class="flex flex-col gap-4">
                    <div>
                        <label class="block text-surface-900 dark:text-surface-0 font-medium mb-2">Kullanıcı Adı</label>
                        <input pInputText formControlName="kullaniciAdi" class="w-full" placeholder="Kullanıcı adınız" />
                    </div>

                    <div>
                        <label class="block text-surface-900 dark:text-surface-0 font-medium mb-2">Şifre</label>
                        <p-password formControlName="sifre" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" placeholder="Şifreniz" />
                    </div>
                    <a routerLink="/sifremi-unuttum" class="text-sm text-primary hover:underline">Şifremi Unuttum</a>
                    @if (hata()) {
                        <p-message severity="error" [text]="hata()" />
                    }

                    <p-button type="submit" label="Giriş Yap" styleClass="w-full mt-2" [loading]="yukleniyor()" [disabled]="form.invalid" />
                </form>
                    
                <div class="text-center mt-5 text-sm text-muted-color">
                    Hesabın yok mu?
                    <a routerLink="/kayit" class="text-primary font-medium no-underline hover:underline ml-1">Kayıt Ol</a>
                </div>
            </div>
        </div>
    `
})
export class Login {
    private auth = inject(AuthService);
    private router = inject(Router);
    private fb = inject(FormBuilder);

    hata = signal('');
    yukleniyor = signal(false);

    form = this.fb.nonNullable.group({
        kullaniciAdi: ['', Validators.required],
        sifre: ['', Validators.required]
    });

    giris() {
        if (this.form.invalid) return;
        this.yukleniyor.set(true);
        this.hata.set('');

        const { kullaniciAdi, sifre } = this.form.getRawValue();
        this.auth.giris(kullaniciAdi, sifre).subscribe({
            next: () => this.router.navigate(['/']),
            error: (err) => {
                this.hata.set(err.error?.mesaj ?? 'Kullanıcı adı veya şifre hatalı.');
                this.yukleniyor.set(false);
            }
        });
    }
}