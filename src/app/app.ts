import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { AdditionalCharges } from './components/additional-charges/additional-charges';
import { PricingMatrix } from './components/pricing-matrix/pricing-matrix';
import {
  ChargeSection,
  PriceValue,
  PricingSection,
  PricingState,
  RawPricingFile,
} from './models/pricing.model';
import { normalizePricing, removeAt, updateAt } from './pricing-normalizer';

const EMPTY_STATE: PricingState = {
  title: 'Loading pricing data',
  sections: [],
  charges: [],
};

@Component({
  selector: 'app-root',
  imports: [AdditionalCharges, PricingMatrix],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly http = inject(HttpClient);

  protected readonly pricingModel = signal<PricingState>(EMPTY_STATE);
  protected readonly pricingForm = form(this.pricingModel);
  protected readonly isLoaded = signal(false);
  protected readonly totalMatrices = computed(() => this.pricingModel().sections.length);
  protected readonly totalCharges = computed(() =>
    this.pricingModel().charges.reduce((total, section) => total + section.charges.length, 0),
  );

  constructor() {
    this.http.get<RawPricingFile>('/Pricing.json').subscribe({
      next: (raw) => {
        this.pricingModel.set(normalizePricing(raw));
        this.isLoaded.set(true);
      },
      error: () => {
        this.pricingModel.set({
          title: 'Pricing data could not be loaded',
          sections: [],
          charges: [],
        });
        this.isLoaded.set(true);
      },
    });
  }

  togglePricingSection(sectionIndex: number): void {
    this.updateSection(sectionIndex, (section) => ({ ...section, open: !section.open }));
  }

  addPricingColumn(sectionIndex: number): void {
    this.updateSection(sectionIndex, (section) => {
      const lastTier = section.itemTiers.at(-1);
      const nextTier = typeof lastTier === 'number' ? lastTier + 1 : '';

      return {
        ...section,
        itemTiers: [...section.itemTiers, nextTier],
        rows: section.rows.map((row) => ({
          ...row,
          values: [...row.values, ''],
        })),
      };
    });
  }

  removePricingColumn(sectionIndex: number, columnIndex: number): void {
    this.updateSection(sectionIndex, (section) => ({
      ...section,
      itemTiers: removeAt(section.itemTiers, columnIndex),
      rows: section.rows.map((row) => ({
        ...row,
        values: removeAt(row.values, columnIndex),
      })),
    }));
  }

  updateTier(sectionIndex: number, columnIndex: number, value: PriceValue): void {
    this.updateSection(sectionIndex, (section) => ({
      ...section,
      itemTiers: updateAt(section.itemTiers, columnIndex, this.coerceValue(value)),
    }));
  }

  updatePrice(
    sectionIndex: number,
    rowIndex: number,
    columnIndex: number,
    value: PriceValue,
  ): void {
    this.updateSection(sectionIndex, (section) => ({
      ...section,
      rows: updateAt(section.rows, rowIndex, {
        ...section.rows[rowIndex],
        values: updateAt(section.rows[rowIndex].values, columnIndex, this.coerceValue(value)),
      }),
    }));
  }

  updateRowLabel(sectionIndex: number, rowIndex: number, value: PriceValue): void {
    this.updateSection(sectionIndex, (section) => ({
      ...section,
      rows: updateAt(section.rows, rowIndex, {
        ...section.rows[rowIndex],
        label: String(value),
      }),
    }));
  }

  updateDiscount(sectionIndex: number, value: PriceValue): void {
    this.updateSection(sectionIndex, (section) => ({
      ...section,
      discount: this.coerceValue(value),
    }));
  }

  toggleChargeSection(sectionIndex: number): void {
    this.updateChargeSection(sectionIndex, (section) => ({ ...section, open: !section.open }));
  }

  updateChargeField(
    sectionIndex: number,
    chargeIndex: number,
    fieldIndex: number,
    valueIndex: number | null,
    value: PriceValue,
  ): void {
    this.updateChargeSection(sectionIndex, (section) => {
      const charge = section.charges[chargeIndex];
      const field = charge.fields[fieldIndex];
      const nextValue =
        valueIndex === null || !Array.isArray(field.value)
          ? this.coerceValue(value)
          : updateAt(field.value, valueIndex, this.coerceValue(value));

      return {
        ...section,
        charges: updateAt(section.charges, chargeIndex, {
          ...charge,
          fields: updateAt(charge.fields, fieldIndex, {
            ...field,
            value: nextValue,
          }),
        }),
      };
    });
  }

  addChargeValue(sectionIndex: number, chargeIndex: number, fieldIndex: number): void {
    this.updateChargeSection(sectionIndex, (section) => {
      const charge = section.charges[chargeIndex];
      const field = charge.fields[fieldIndex];
      const values = Array.isArray(field.value) ? field.value : [field.value];

      return {
        ...section,
        charges: updateAt(section.charges, chargeIndex, {
          ...charge,
          fields: updateAt(charge.fields, fieldIndex, {
            ...field,
            value: [...values, ''],
          }),
        }),
      };
    });
  }

  removeChargeValue(
    sectionIndex: number,
    chargeIndex: number,
    fieldIndex: number,
    valueIndex: number,
  ): void {
    this.updateChargeSection(sectionIndex, (section) => {
      const charge = section.charges[chargeIndex];
      const field = charge.fields[fieldIndex];

      return {
        ...section,
        charges: updateAt(section.charges, chargeIndex, {
          ...charge,
          fields: updateAt(charge.fields, fieldIndex, {
            ...field,
            value: Array.isArray(field.value) ? removeAt(field.value, valueIndex) : field.value,
          }),
        }),
      };
    });
  }

  private updateSection(sectionIndex: number, updater: (section: PricingSection) => PricingSection): void {
    this.pricingModel.update((state) => ({
      ...state,
      sections: updateAt(state.sections, sectionIndex, updater(state.sections[sectionIndex])),
    }));
  }

  private updateChargeSection(
    sectionIndex: number,
    updater: (section: ChargeSection) => ChargeSection,
  ): void {
    this.pricingModel.update((state) => ({
      ...state,
      charges: updateAt(state.charges, sectionIndex, updater(state.charges[sectionIndex])),
    }));
  }

  private coerceValue(value: PriceValue): PriceValue {
    if (typeof value !== 'string') {
      return value;
    }

    const trimmed = value.trim();
    if (trimmed === '') {
      return '';
    }

    const numericValue = Number(trimmed);
    return Number.isFinite(numericValue) ? numericValue : value;
  }
}
