import { Pipe, PipeTransform, inject } from '@angular/core';
import { DilService } from './dil.service';

@Pipe({ name: 'cevir', standalone: true, pure: false })
export class CevirPipe implements PipeTransform {
    private dil = inject(DilService);

    transform(anahtar: string): string {
        return this.dil.cevir(anahtar);
    }
}