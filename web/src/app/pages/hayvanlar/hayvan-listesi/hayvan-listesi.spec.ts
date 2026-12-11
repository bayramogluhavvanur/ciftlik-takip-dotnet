import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HayvanListesi } from './hayvan-listesi';

describe('HayvanListesi', () => {
  let component: HayvanListesi;
  let fixture: ComponentFixture<HayvanListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HayvanListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HayvanListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
