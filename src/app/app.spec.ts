import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(HttpTestingController).expectOne('/Pricing.json').flush({
      data: { embroidered_specials: { rui: {} } },
    });
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render normalized pricing data', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(HttpTestingController).expectOne('/Pricing.json').flush({
      data: {
        embroidered_specials: {
          rui: {
            default: {
              price: [4.52, 'dropout'],
              discount: 6,
              item_tier: [1, 5000],
            },
            additional_charge: {
              additional_charge: {
                blunt_corners: { price: 0.14 },
              },
            },
          },
        },
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Embroidered Specials / RUI');
    expect(compiled.textContent).toContain('Default');
    expect(compiled.textContent).toContain('Blunt Corners');
  });
});
