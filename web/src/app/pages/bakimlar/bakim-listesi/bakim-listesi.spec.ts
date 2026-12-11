import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BakimListesi } from './bakim-listesi';

describe('BakimListesi', () => {
  let component: BakimListesi;
  let fixture: ComponentFixture<BakimListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BakimListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BakimListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
