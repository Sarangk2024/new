import { Component, input, output } from '@angular/core';
import { ChargeSection, PriceValue } from '../../models/pricing.model';

@Component({
  selector: 'app-additional-charges',
  templateUrl: './additional-charges.html',
  styleUrl: './additional-charges.css',
})
export class AdditionalCharges {
  readonly section = input.required<ChargeSection>();

  readonly toggleOpen = output<void>();
  readonly fieldChanged = output<{
    chargeIndex: number;
    fieldIndex: number;
    valueIndex: number | null;
    value: PriceValue;
  }>();
  readonly addValue = output<{ chargeIndex: number; fieldIndex: number }>();
  readonly removeValue = output<{ chargeIndex: number; fieldIndex: number; valueIndex: number }>();

  eventValue(event: Event): PriceValue {
    return (event.target as HTMLInputElement).value;
  }

  isList(value: PriceValue | PriceValue[]): value is PriceValue[] {
    return Array.isArray(value);
  }
}
