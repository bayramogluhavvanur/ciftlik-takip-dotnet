import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BelgeListesi } from './belge-listesi';

describe('BelgeListesi', () => {
  let component: BelgeListesi;
  let fixture: ComponentFixture<BelgeListesi>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BelgeListesi]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BelgeListesi);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
