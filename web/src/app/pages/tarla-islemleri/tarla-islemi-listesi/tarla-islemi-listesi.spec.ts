import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TarlaIslemiListesi } from './tarla-islemi-listesi';

describe('TarlaIslemiListesi', () => {
  let component: TarlaIslemiListesi;
  let fixture: ComponentFixture<TarlaIslemiListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarlaIslemiListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TarlaIslemiListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
