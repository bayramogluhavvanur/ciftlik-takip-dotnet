import { Component, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MenuItem } from 'primeng/api';
import { AppMenuitem } from './app.menuitem';
import { DilService } from '../../dil.service';

@Component({
    selector: 'app-menu',
    standalone: true,
    imports: [CommonModule, AppMenuitem, RouterModule],
    template: `<ul class="layout-menu">
        @for (item of model; track item.label) {
            @if (!item.separator) {
                <li app-menuitem [item]="item" [root]="true"></li>
            } @else {
                <li class="menu-separator"></li>
            }
        }
    </ul> `,
})
export class AppMenu {
    model: MenuItem[] = [];

    private dil = inject(DilService);

    constructor() {
        effect(() => {
            this.dil.dil(); // Dil değiştiğinde menüyü otomatik yeniler

            this.model = [
                {
                    label: 'Profil', icon: 'pi pi-fw pi-user', routerLink: ['/profil'] 
                },
                {
                    label: this.dil.cevir('MENU.TARLA_YONETIMI'),
                    items: [
                        { label: this.dil.cevir('MENU.TARLALAR'), icon: 'pi pi-fw pi-map', routerLink: ['/tarlalar'] },
                        { label: this.dil.cevir('MENU.EKIMLER'), icon: 'pi pi-fw pi-calendar', routerLink: ['/ekimler'] },
                        { label: this.dil.cevir('MENU.TARLA_ISLEMLERI'), icon: 'pi pi-fw pi-cog', routerLink: ['/tarla-islemleri'] },
                        { label: this.dil.cevir('MENU.HASATLAR'), icon: 'pi pi-fw pi-box', routerLink: ['/hasatlar'] }
                    ]
                },
                {
                    label: this.dil.cevir('MENU.HAYVAN_YONETIMI'),
                    items: [
                        { label: this.dil.cevir('MENU.HAYVANLAR'), icon: 'pi pi-fw pi-heart', routerLink: ['/hayvanlar'] },
                        { label: this.dil.cevir('MENU.ASILAR'), icon: 'pi pi-fw pi-shield', routerLink: ['/asilar'] },
                        { label: this.dil.cevir('MENU.YEMLER'), icon: 'pi pi-fw pi-shopping-bag', routerLink: ['/yemler'] },
                        { label: this.dil.cevir('MENU.ILACLAR'), icon: 'pi pi-fw pi-plus-circle', routerLink: ['/ilaclar'] }
                    ]
                },
                {
                    label: this.dil.cevir('MENU.ARAC_YONETIMI'),
                    items: [
                        { label: this.dil.cevir('MENU.ARACLAR'), icon: 'pi pi-fw pi-truck', routerLink: ['/araclar'] },
                        { label: this.dil.cevir('MENU.BAKIMLAR'), icon: 'pi pi-fw pi-wrench', routerLink: ['/bakimlar'] },
                        { label: this.dil.cevir('MENU.BELGELER'), icon: 'pi pi-fw pi-file', routerLink: ['/belgeler'] }
                    ]
                }
            ];
        });
    }
}
