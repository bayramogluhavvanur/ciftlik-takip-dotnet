import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YemListesi } from './yem-listesi';

describe('YemListesi', () => {
  let component: YemListesi;
  let fixture: ComponentFixture<YemListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YemListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YemListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
