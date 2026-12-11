import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AracListesi } from './arac-listesi';

describe('AracListesi', () => {
  let component: AracListesi;
  let fixture: ComponentFixture<AracListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AracListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AracListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
