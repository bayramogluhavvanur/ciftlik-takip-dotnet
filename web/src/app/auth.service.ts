import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './config';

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
    return this.http
      .post<{ token: string }>(`${API_URL}/auth/giris`, { kullaniciAdi, sifre })
      .pipe(tap(yanit => localStorage.setItem(this.anahtar, yanit.token)));
  }
kayit(kullaniciAdi: string, email: string, telefon: string, sifre: string) {
        return this.http
            .post<{ token: string }>(`${API_URL}/auth/kayit`, { kullaniciAdi, email, telefon, sifre })
            .pipe(tap(yanit => localStorage.setItem(this.anahtar, yanit.token)));
    }

  cikis() {
    localStorage.removeItem(this.anahtar);
    this.router.navigate(['/giris']);
  }
}