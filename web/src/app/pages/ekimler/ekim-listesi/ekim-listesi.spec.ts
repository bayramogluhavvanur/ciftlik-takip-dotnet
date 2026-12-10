import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EkimListesi } from './ekim-listesi';

describe('EkimListesi', () => {
  let component: EkimListesi;
  let fixture: ComponentFixture<EkimListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EkimListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EkimListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
