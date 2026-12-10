import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  listele<T>(yol: string) {
    return this.http.get<T[]>(`${API_URL}/${yol}`);
  }

  ekle(yol: string, veri: object) {
    return this.http.post(`${API_URL}/${yol}`, veri);
  }

  guncelle(yol: string, id: number, veri: object) {
    return this.http.put(`${API_URL}/${yol}/${id}`, veri);
  }

  sil(yol: string, id: number) {
    return this.http.delete(`${API_URL}/${yol}/${id}`);
  }
}