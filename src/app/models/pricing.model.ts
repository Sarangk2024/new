export type PriceValue = number | string;

export interface PricingState {
  title: string;
  sections: PricingSection[];
  charges: ChargeSection[];
}

export interface PricingSection {
  id: string;
  label: string;
  kind: 'flat' | 'size';
  open: boolean;
  discount: PriceValue;
  itemTiers: PriceValue[];
  rows: PricingRow[];
}

export interface PricingRow {
  id: string;
  label: string;
  values: PriceValue[];
}

export interface ChargeSection {
  id: string;
  label: string;
  open: boolean;
  charges: ChargeItem[];
}

export interface ChargeItem {
  id: string;
  label: string;
  fields: ChargeField[];
}

export interface ChargeField {
  key: string;
  label: string;
  value: PriceValue | PriceValue[];
}

export interface RawPricingFile {
  data: {
    embroidered_specials: {
      rui: Record<string, RawPricingNode>;
    };
  };
}

export interface RawPricingNode {
  discount?: PriceValue;
  item_tier?: PriceValue[];
  price?: PriceValue[];
  size_tier?: Array<{ size: PriceValue; price: PriceValue[] }> | PriceValue[];
  additional_charge?: Record<string, Record<string, PriceValue | PriceValue[]>>;
}
