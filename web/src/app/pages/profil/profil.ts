import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../auth.service';
import { DilService } from '../../dil.service';

@Component({
    selector: 'app-profil',
    standalone: true,
    imports: [FormsModule, AvatarModule, ButtonModule, InputTextModule, MessageModule, PasswordModule],
    template: `
        <div class="grid grid-cols-12 gap-6">
            <div class="col-span-12">
                <div class="card flex flex-wrap items-center justify-between gap-4 mb-0">
                    <div class="flex items-center gap-4">
                        @if (fotoUrl()) {
                            <img
                                [src]="fotoUrl()"
                                alt="Profil fotoğrafı"
                                class="w-16 h-16 rounded-full object-cover border border-surface"
                            />
                        } @else {
                            <p-avatar
                                [label]="basHarf()"
                                size="xlarge"
                                shape="circle"
                                styleClass="bg-primary text-primary-contrast font-semibold"
                            />
                        }
                        <div>
                            <div class="text-xl font-semibold">{{ kullaniciAdi() || '-' }}</div>
                            <div class="text-sm text-muted-color">{{ email || '-' }}</div>
                        </div>
                    </div>

                    <div class="flex items-center gap-2">
                        <input
                            #dosyaInput
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            class="hidden"
                            (change)="fotoSecildi($event)"
                        />
                        <p-button
                            [label]="dil.dil() === 'en' ? 'Upload Photo' : 'Fotoğraf Yükle'"
                            icon="pi pi-camera"
                            [outlined]="true"
                            [loading]="fotoYukleniyor()"
                            (onClick)="dosyaInput.click()"
                        />
                        @if (fotoUrl()) {
                            <p-button
                                [label]="dil.dil() === 'en' ? 'Remove' : 'Kaldır'"
                                icon="pi pi-trash"
                                severity="danger"
                                [text]="true"
                                [loading]="fotoYukleniyor()"
                                (onClick)="fotoKaldir()"
                            />
                        }
                    </div>
                </div>
            </div>

            <div class="col-span-12 lg:col-span-6">
                <div class="card h-full mb-0">
                    <h2 class="text-xl font-semibold mb-1">{{ dil.dil() === 'en' ? 'Profile Information' : 'Profil Bilgileri' }}</h2>
                    <p class="text-sm text-muted-color mb-4">
                        {{ dil.dil() === 'en' ? 'Update your email and phone number for reminders.' : 'Hatırlatmalar için e-posta ve telefon bilgilerini güncelleyebilirsin.' }}
                    </p>

                    @if (basari()) {
                        <p-message severity="success" [text]="basari()" styleClass="w-full mb-4" />
                    }
                    @if (hata()) {
                        <p-message severity="error" [text]="hata()" styleClass="w-full mb-4" />
                    }

                    <form (ngSubmit)="kaydet()" class="flex flex-col gap-4">
                        <div>
                            <label class="block mb-2 font-medium">{{ dil.dil() === 'en' ? 'Username' : 'Kullanıcı Adı' }}</label>
                            <input pInputText [value]="kullaniciAdi()" disabled class="w-full" />
                        </div>

                        <div>
                            <label for="email" class="block mb-2 font-medium">{{ dil.dil() === 'en' ? 'Email' : 'E-posta' }}</label>
                            <input pInputText id="email" name="email" type="email" [(ngModel)]="email" class="w-full" required />
                        </div>

                        <div>
                            <label for="telefon" class="block mb-2 font-medium">{{ dil.dil() === 'en' ? 'Phone' : 'Telefon' }}</label>
                            <input pInputText id="telefon" name="telefon" type="text" [(ngModel)]="telefon" class="w-full" />
                        </div>

                        <p-button type="submit" [label]="dil.dil() === 'en' ? 'Save' : 'Kaydet'" icon="pi pi-check" [loading]="yukleniyor()" />
                    </form>
                </div>
            </div>

            <div class="col-span-12 lg:col-span-6">
                <div class="card h-full mb-0">
                    <h2 class="text-xl font-semibold mb-1">{{ dil.dil() === 'en' ? 'Change Password' : 'Şifre Değiştir' }}</h2>
                    <p class="text-sm text-muted-color mb-4">
                        {{ dil.dil() === 'en' ? 'Enter your current password to set a new one.' : 'Yeni bir şifre belirlemek için mevcut şifreni gir.' }}
                    </p>

                    @if (sifreBasari()) {
                        <p-message severity="success" [text]="sifreBasari()" styleClass="w-full mb-4" />
                    }
                    @if (sifreHata()) {
                        <p-message severity="error" [text]="sifreHata()" styleClass="w-full mb-4" />
                    }

                    <form (ngSubmit)="sifreGuncelle()" class="flex flex-col gap-4">
                        <div>
                            <label for="mevcutSifre" class="block mb-2 font-medium">{{ dil.dil() === 'en' ? 'Current Password' : 'Mevcut Şifre' }}</label>
                            <p-password
                                inputId="mevcutSifre"
                                name="mevcutSifre"
                                [(ngModel)]="mevcutSifre"
                                [toggleMask]="true"
                                [feedback]="false"
                                styleClass="w-full"
                                inputStyleClass="w-full"
                                required
                            />
                        </div>

                        <div>
                            <label for="yeniSifre" class="block mb-2 font-medium">{{ dil.dil() === 'en' ? 'New Password' : 'Yeni Şifre' }}</label>
                            <p-password
                                inputId="yeniSifre"
                                name="yeniSifre"
                                [(ngModel)]="yeniSifre"
                                [toggleMask]="true"
                                [feedback]="true"
                                [promptLabel]="dil.dil() === 'en' ? 'Enter a password' : 'Bir şifre gir'"
                                [weakLabel]="dil.dil() === 'en' ? 'Weak' : 'Zayıf'"
                                [mediumLabel]="dil.dil() === 'en' ? 'Medium' : 'Orta'"
                                [strongLabel]="dil.dil() === 'en' ? 'Strong' : 'Güçlü'"
                                styleClass="w-full"
                                inputStyleClass="w-full"
                                required
                            />
                        </div>

                        <div>
                            <label for="yeniSifreTekrar" class="block mb-2 font-medium">{{ dil.dil() === 'en' ? 'Confirm New Password' : 'Yeni Şifre (Tekrar)' }}</label>
                            <p-password
                                inputId="yeniSifreTekrar"
                                name="yeniSifreTekrar"
                                [(ngModel)]="yeniSifreTekrar"
                                [toggleMask]="true"
                                [feedback]="false"
                                styleClass="w-full"
                                inputStyleClass="w-full"
                                required
                            />
                            @if (yeniSifreTekrar && yeniSifre !== yeniSifreTekrar) {
                                <small class="text-red-500 block mt-1">
                                    {{ dil.dil() === 'en' ? 'Passwords do not match.' : 'Yeni şifreler birbiriyle eşleşmiyor.' }}
                                </small>
                            }
                        </div>

                        <p-button
                            type="submit"
                            [label]="dil.dil() === 'en' ? 'Update Password' : 'Şifreyi Değiştir'"
                            icon="pi pi-lock"
                            [loading]="sifreYukleniyor()"
                            [disabled]="!mevcutSifre || !yeniSifre || !yeniSifreTekrar || yeniSifre !== yeniSifreTekrar"
                        />
                    </form>
                </div>
            </div>
        </div>
    `
})
export class Profil implements OnInit, OnDestroy {
    private auth = inject(AuthService);
    dil = inject(DilService);

    kullaniciAdi = signal('');
    email = '';
    telefon = '';
    yukleniyor = signal(false);
    basari = signal('');
    hata = signal('');

    fotoUrl = signal<string | null>(null);
    fotoYukleniyor = signal(false);

    mevcutSifre = '';
    yeniSifre = '';
    yeniSifreTekrar = '';
    sifreYukleniyor = signal(false);
    sifreBasari = signal('');
    sifreHata = signal('');

    basHarf = computed(() => (this.kullaniciAdi()?.[0] ?? '?').toUpperCase());

    ngOnInit() {
        this.auth.profilGetir().subscribe({
            next: (veri) => {
                this.kullaniciAdi.set(veri.kullaniciAdi ?? '');
                this.email = veri.email ?? '';
                this.telefon = veri.telefon ?? '';
            },
            error: () => this.hata.set(this.dil.dil() === 'en' ? 'Could not load profile.' : 'Profil bilgileri yüklenemedi.')
        });
        this.fotoyuYukle();
    }

    ngOnDestroy() {
        this.blobTemizle();
    }

    fotoyuYukle() {
        this.auth.profilFotoGetir().subscribe({
            next: (blob) => {
                this.blobTemizle();
                this.fotoUrl.set(URL.createObjectURL(blob));
            },
            error: () => this.fotoUrl.set(null)
        });
    }

    fotoSecildi(event: Event) {
        const input = event.target as HTMLInputElement;
        const dosya = input.files?.[0];
        if (!dosya) return;

        this.hata.set('');
        this.basari.set('');

        if (dosya.size > 10 * 1024 * 1024) {
            this.hata.set(this.dil.dil() === 'en' ? 'Photo must be at most 10 MB.' : 'Fotoğraf en fazla 10 MB olabilir.');
            input.value = '';
            return;
        }

        this.fotoYukleniyor.set(true);
        this.auth.profilFotoYukle(dosya).subscribe({
            next: () => {
                this.fotoYukleniyor.set(false);
                this.basari.set(this.dil.dil() === 'en' ? 'Profile photo updated.' : 'Profil fotoğrafı güncellendi.');
                this.fotoyuYukle();
                input.value = '';
            },
            error: (err) => {
                this.fotoYukleniyor.set(false);
                this.hata.set(err?.error?.mesaj || (this.dil.dil() === 'en' ? 'Photo upload failed.' : 'Fotoğraf yüklenemedi.'));
                input.value = '';
            }
        });
    }

    fotoKaldir() {
        this.fotoYukleniyor.set(true);
        this.auth.profilFotoSil().subscribe({
            next: () => {
                this.blobTemizle();
                this.fotoUrl.set(null);
                this.fotoYukleniyor.set(false);
                this.basari.set(this.dil.dil() === 'en' ? 'Profile photo removed.' : 'Profil fotoğrafı kaldırıldı.');
            },
            error: () => {
                this.fotoYukleniyor.set(false);
                this.hata.set(this.dil.dil() === 'en' ? 'Could not remove photo.' : 'Fotoğraf kaldırılamadı.');
            }
        });
    }

    kaydet() {
        this.basari.set('');
        this.hata.set('');
        this.yukleniyor.set(true);

        this.auth.profilGuncelle({ email: this.email, telefon: this.telefon }).subscribe({
            next: () => {
                this.basari.set(this.dil.dil() === 'en' ? 'Profile updated.' : 'Profil güncellendi.');
                this.yukleniyor.set(false);
            },
            error: (err) => {
                const liste = err?.error?.hatalar;
                this.hata.set(Array.isArray(liste) ? liste.join(' ') : (this.dil.dil() === 'en' ? 'Update failed.' : 'Güncelleme başarısız.'));
                this.yukleniyor.set(false);
            }
        });
    }

    sifreGuncelle() {
        this.sifreBasari.set('');
        this.sifreHata.set('');

        if (this.yeniSifre !== this.yeniSifreTekrar) {
            this.sifreHata.set(this.dil.dil() === 'en' ? 'Passwords do not match.' : 'Yeni şifreler birbiriyle eşleşmiyor.');
            return;
        }

        this.sifreYukleniyor.set(true);
        this.auth.sifreDegistir({
            mevcutSifre: this.mevcutSifre,
            yeniSifre: this.yeniSifre
        }).subscribe({
            next: () => {
                this.sifreBasari.set(this.dil.dil() === 'en' ? 'Password updated successfully.' : 'Şifre başarıyla değiştirildi.');
                this.mevcutSifre = '';
                this.yeniSifre = '';
                this.yeniSifreTekrar = '';
                this.sifreYukleniyor.set(false);
            },
            error: (err) => {
                const liste = err?.error?.hatalar;
                this.sifreHata.set(Array.isArray(liste) ? liste.join(' ') : (this.dil.dil() === 'en' ? 'Could not change password.' : 'Şifre değiştirilemedi.'));
                this.sifreYukleniyor.set(false);
            }
        });
    }

    private blobTemizle() {
        const mevcut = this.fotoUrl();
        if (mevcut) URL.revokeObjectURL(mevcut);
    }
}