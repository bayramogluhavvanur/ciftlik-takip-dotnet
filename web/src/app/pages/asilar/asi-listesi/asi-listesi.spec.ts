import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsiListesi } from './asi-listesi';

describe('AsiListesi', () => {
  let component: AsiListesi;
  let fixture: ComponentFixture<AsiListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsiListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AsiListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
