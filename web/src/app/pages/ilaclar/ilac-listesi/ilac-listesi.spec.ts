import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IlacListesi } from './ilac-listesi';

describe('IlacListesi', () => {
  let component: IlacListesi;
  let fixture: ComponentFixture<IlacListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IlacListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IlacListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
