import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HasatListesi } from './hasat-listesi';

describe('HasatListesi', () => {
  let component: HasatListesi;
  let fixture: ComponentFixture<HasatListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HasatListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HasatListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
