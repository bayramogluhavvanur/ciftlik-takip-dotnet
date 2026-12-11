import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [ReactiveFormsModule, RouterModule, ButtonModule, InputTextModule, PasswordModule, MessageModule],
    template: `
        <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-screen px-4">
            <div class="w-full max-w-md bg-surface-0 dark:bg-surface-900 p-8 rounded-2xl shadow-md">
                <div class="text-center mb-6">
                    <div class="text-surface-900 dark:text-surface-0 text-2xl font-semibold mb-1">Hesap Oluştur</div>
                    <span class="text-muted-color text-sm">Kendi çiftlik kayıtlarınız için kaydolun</span>
                </div>

                <form [formGroup]="form" (ngSubmit)="kayitOl()" class="flex flex-col gap-4">
                    <div>
                        <label class="block text-surface-900 dark:text-surface-0 font-medium mb-2">Kullanıcı Adı *</label>
                        <input pInputText formControlName="kullaniciAdi" class="w-full" placeholder="Kullanıcı adı seçin" />
                    </div>

                    <div>
                        <label class="block text-surface-900 dark:text-surface-0 font-medium mb-2">E-posta *</label>
                        <input type="email" pInputText formControlName="email" class="w-full" placeholder="ornek@mail.com" />
                    </div>

                    <div>
                        <label class="block text-surface-900 dark:text-surface-0 font-medium mb-2">Telefon Numarası *</label>
                        <input type="tel" pInputText formControlName="telefon" class="w-full" placeholder="05XX XXX XX XX" />
                    </div>

                    <div>
                        <label class="block text-surface-900 dark:text-surface-0 font-medium mb-2">Şifre (en az 8 karakter) *</label>
                        <p-password formControlName="sifre" [toggleMask]="true" [feedback]="false" styleClass="w-full" inputStyleClass="w-full" placeholder="En az 8 karakter" />
                    </div>

                    @if (hata()) {
                        <p-message severity="error" [text]="hata()" />
                    }

                    <p-button type="submit" label="Kayıt Ol" styleClass="w-full mt-2" [loading]="yukleniyor()" [disabled]="form.invalid" />
                </form>

                <div class="text-center mt-5 text-sm text-muted-color">
                    Zaten hesabın var mı?
                    <a routerLink="/giris" class="text-primary font-medium no-underline hover:underline ml-1">Giriş Yap</a>
                </div>
            </div>
        </div>
    `
})
export class Register {
    private auth = inject(AuthService);
    private router = inject(Router);
    private fb = inject(FormBuilder);

    hata = signal('');
    yukleniyor = signal(false);

    form = this.fb.nonNullable.group({
        kullaniciAdi: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        telefon: ['', Validators.required],
        sifre: ['', [Validators.required, Validators.minLength(8)]]
    });

    kayitOl() {
        if (this.form.invalid) return;
        this.yukleniyor.set(true);
        this.hata.set('');

        const { kullaniciAdi, email, telefon, sifre } = this.form.getRawValue();
        this.auth.kayit(kullaniciAdi, email, telefon, sifre).subscribe({
            next: () => this.router.navigate(['/']),
            error: (err) => {
                const liste = err.error?.hatalar as string[] | undefined;
                this.hata.set(liste?.length ? liste.join(' ') : 'Kayıt sırasında bir hata oluştu.');
                this.yukleniyor.set(false);
            }
        });
    }
}