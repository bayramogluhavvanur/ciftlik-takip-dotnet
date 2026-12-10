import { Routes } from '@angular/router';
import { AppLayout } from './app/layout/component/app.layout';
import { Dashboard } from './app/pages/dashboard/dashboard';
import { Documentation } from './app/pages/documentation/documentation';
import { Landing } from './app/pages/landing/landing';
import { Notfound } from './app/pages/notfound/notfound';

export const appRoutes: Routes = [
    {
        path: '',
        component: AppLayout,
        children: [
           { path: '', component: Dashboard },
           { path: 'tarlalar', loadComponent: () => import('./app/pages/tarlalar/tarla-listesi/tarla-listesi').then(m => m.TarlaListesi) },
           { path: 'ekimler', loadComponent: () => import('./app/pages/ekimler/ekim-listesi/ekim-listesi').then(m => m.EkimListesi) }
    ]
    },
    { path: 'landing', component: Landing },
    { path: 'notfound', component: Notfound },
    { path: 'auth', loadChildren: () => import('./app/pages/auth/auth.routes') },
    { path: '**', redirectTo: '/notfound' }
];
