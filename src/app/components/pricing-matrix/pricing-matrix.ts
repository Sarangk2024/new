import { Component, input, output } from '@angular/core';
import { PriceValue, PricingSection } from '../../models/pricing.model';

@Component({
  selector: 'app-pricing-matrix',
  templateUrl: './pricing-matrix.html',
  styleUrl: './pricing-matrix.css',
})
export class PricingMatrix {
  readonly section = input.required<PricingSection>();

  readonly toggleOpen = output<void>();
  readonly addColumn = output<void>();
  readonly removeColumn = output<number>();
  readonly tierChanged = output<{ columnIndex: number; value: PriceValue }>();
  readonly priceChanged = output<{ rowIndex: number; columnIndex: number; value: PriceValue }>();
  readonly rowLabelChanged = output<{ rowIndex: number; value: PriceValue }>();
  readonly discountChanged = output<PriceValue>();

  eventValue(event: Event): PriceValue {
    return (event.target as HTMLInputElement).value;
  }
}
