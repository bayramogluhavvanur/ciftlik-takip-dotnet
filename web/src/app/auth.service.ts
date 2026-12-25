import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './config';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);
    private readonly anahtar = 'ciftlik_token';

    get token(): string | null {
        return localStorage.getItem(this.anahtar);
    }

    girisYapmis(): boolean {
        return !!this.token;
    }

    giris(kullaniciAdi: string, sifre: string) {
        return this.http.post<{ token: string }>(`${API_URL}/auth/giris`, { kullaniciAdi, sifre }).pipe(tap((yanit) => localStorage.setItem(this.anahtar, yanit.token)));
    }
    kayit(kullaniciAdi: string, email: string, telefon: string, sifre: string) {
        return this.http.post<{ token: string }>(`${API_URL}/auth/kayit`, { kullaniciAdi, email, telefon, sifre }).pipe(tap((yanit) => localStorage.setItem(this.anahtar, yanit.token)));
    }

    profilGetir() {
        return this.http.get<{ kullaniciAdi: string; email: string; telefon: string }>(`${environment.apiUrl}/auth/profil`);
    }

    profilGuncelle(veri: { email: string; telefon: string }) {
        return this.http.put<{ mesaj: string }>(`${environment.apiUrl}/auth/profil`, veri);
    }

    sifremiUnuttum(email: string) {
        return this.http.post<{ mesaj: string }>(`${environment.apiUrl}/auth/sifremi-unuttum`, { email });
    }

    sifreSifirla(veri: { email: string; token: string; yeniSifre: string }) {
        return this.http.post<{ mesaj: string }>(`${environment.apiUrl}/auth/sifre-sifirla`, veri);
    }
    sifreDegistir(veri: { mevcutSifre: string; yeniSifre: string }) {
        return this.http.post<{ mesaj: string }>(`${environment.apiUrl}/auth/sifre-degistir`, veri);
    }
    profilFotoGetir() {
        return this.http.get(`${environment.apiUrl}/auth/profil-foto`, {
            responseType: 'blob'
        });
    }

    profilFotoYukle(dosya: File) {
        const formData = new FormData();
        formData.append('dosya', dosya);
        return this.http.post<{ mesaj: string }>(`${environment.apiUrl}/auth/profil-foto`, formData);
    }

    profilFotoSil() {
        return this.http.delete<{ mesaj: string }>(`${environment.apiUrl}/auth/profil-foto`);
    }

    cikis() {
        localStorage.removeItem(this.anahtar);
        this.router.navigate(['/giris']);
    }
}
