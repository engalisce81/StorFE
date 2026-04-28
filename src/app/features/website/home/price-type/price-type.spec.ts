import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PriceType } from './price-type';

describe('PriceType', () => {
  let component: PriceType;
  let fixture: ComponentFixture<PriceType>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PriceType]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PriceType);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
