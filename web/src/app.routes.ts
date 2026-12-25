import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';
import { authGuard } from './app/auth.guard';
import { Profil } from './app/pages/profil/profil';
import { SifremiUnuttum } from './app/pages/sifremi-unuttum/sifremi-unuttum';
import { SifreSifirla } from './app/pages/sifre-sifirla/sifre-sifirla';
import { Takvim } from './app/pages/takvim/takvim';

export const appRoutes: Routes = [
    { path: 'giris', loadComponent: () => import('./app/pages/auth/login').then(m => m.Login) },
    { path: 'kayit', loadComponent: () => import('./app/pages/auth/register').then(m => m.Register) },
    { path: 'sifremi-unuttum', component: SifremiUnuttum },
    { path: 'sifre-sifirla', component: SifreSifirla },
    {
        path: '',
        component: AppLayout,
        canActivate: [authGuard],
        children: [
           { path: '', component: Dashboard },
           { path: 'profil', component: Profil },
           { path: 'takvim', component: Takvim },
           { path: 'tarlalar', loadComponent: () => import('./app/pages/tarlalar/tarla-listesi/tarla-listesi').then(m => m.TarlaListesi) },
           { path: 'ekimler', loadComponent: () => import('./app/pages/ekimler/ekim-listesi/ekim-listesi').then(m => m.EkimListesi) },
           { path: 'tarla-islemleri', loadComponent: () => import('./app/pages/tarla-islemleri/tarla-islemi-listesi/tarla-islemi-listesi').then(m => m.TarlaIslemiListesi) },
           { path: 'hasatlar', loadComponent: () => import('./app/pages/hasatlar/hasat-listesi/hasat-listesi').then(m => m.HasatListesi) },
           { path: 'hayvanlar', loadComponent: () => import('./app/pages/hayvanlar/hayvan-listesi/hayvan-listesi').then(m => m.HayvanListesi) },
           { path: 'asilar', loadComponent: () => import('./app/pages/asilar/asi-listesi/asi-listesi').then(m => m.AsiListesi) },
           { path: 'yemler', loadComponent: () => import('./app/pages/yemler/yem-listesi/yem-listesi').then(m => m.YemListesi) },
           { path: 'ilaclar', loadComponent: () => import('./app/pages/ilaclar/ilac-listesi/ilac-listesi').then(m => m.IlacListesi) },
           { path: 'araclar', loadComponent: () => import('./app/pages/araclar/arac-listesi/arac-listesi').then(m => m.AracListesi) },
           { path: 'bakimlar', loadComponent: () => import('./app/pages/bakimlar/bakim-listesi/bakim-listesi').then(m => m.BakimListesi) },
           { path: 'belgeler', loadComponent: () => import('./app/pages/belgeler/belge-listesi/belge-listesi').then(m => m.BelgeListesi) },
    ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
