import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (istek, sonraki) => {
  const auth = inject(AuthService);
  const token = auth.token;
  const yeniIstek = token
    ? istek.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : istek;

  return sonraki(yeniIstek).pipe(
    catchError((hata: HttpErrorResponse) => {
      if (hata.status === 401 && !istek.url.includes('/auth/giris')) {
        auth.cikis();
      }
      return throwError(() => hata);
    }),
  );
};