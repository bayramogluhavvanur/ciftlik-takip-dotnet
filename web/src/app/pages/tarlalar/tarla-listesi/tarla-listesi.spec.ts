import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TarlaListesi } from './tarla-listesi';

describe('TarlaListesi', () => {
  let component: TarlaListesi;
  let fixture: ComponentFixture<TarlaListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarlaListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TarlaListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
