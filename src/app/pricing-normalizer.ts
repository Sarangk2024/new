import {
  ChargeField,
  ChargeItem,
  ChargeSection,
  PriceValue,
  PricingSection,
  PricingState,
  RawPricingFile,
  RawPricingNode,
} from './models/pricing.model';

export function normalizePricing(raw: RawPricingFile): PricingState {
  const nodes = raw.data.embroidered_specials.rui;
  const sections: PricingSection[] = [];
  const charges: ChargeSection[] = [];

  for (const [key, node] of Object.entries(nodes)) {
    if (isPricingNode(node)) {
      sections.push(toPricingSection(key, node));
    }

    if (node.additional_charge) {
      charges.push({
        id: `${key}-additional-charge`,
        label: key === 'additional_charge' ? 'Additional Charge' : `${toTitle(key)} Additional Charge`,
        open: key === 'additional_charge',
        charges: Object.entries(node.additional_charge).map(([chargeKey, charge]) =>
          toChargeItem(chargeKey, charge),
        ),
      });
    }
  }

  return {
    title: 'Embroidered Specials / RUI',
    sections,
    charges,
  };
}

function isPricingNode(node: RawPricingNode): boolean {
  return Array.isArray(node.price) || hasSizeMatrix(node);
}

function toPricingSection(key: string, node: RawPricingNode): PricingSection {
  if (hasSizeMatrix(node)) {
    return {
      id: key,
      label: toTitle(key),
      kind: 'size',
      open: key === 'fr',
      discount: node.discount ?? 0,
      itemTiers: [...(node.item_tier ?? [])],
      rows: node.size_tier.map((tier) => ({
        id: `${key}-${tier.size}`,
        label: `${tier.size}`,
        values: [...tier.price],
      })),
    };
  }

  return {
    id: key,
    label: toTitle(key),
    kind: 'flat',
    open: key === 'default',
    discount: node.discount ?? 0,
    itemTiers: [...(node.item_tier ?? [])],
    rows: [
      {
        id: `${key}-price`,
        label: 'Price',
        values: [...(node.price ?? [])],
      },
    ],
  };
}

function hasSizeMatrix(node: RawPricingNode): node is RawPricingNode & {
  size_tier: Array<{ size: PriceValue; price: PriceValue[] }>;
} {
  return Array.isArray(node.size_tier) && node.size_tier.every((tier) => typeof tier === 'object');
}

function toChargeItem(key: string, charge: Record<string, PriceValue | PriceValue[]>): ChargeItem {
  return {
    id: key,
    label: toTitle(key),
    fields: Object.entries(charge).map(([fieldKey, value]) => ({
      key: fieldKey,
      label: toTitle(fieldKey),
      value: Array.isArray(value) ? [...value] : value,
    })),
  };
}

export function toTitle(value: string): string {
  return value
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function updateAt<T>(items: T[], index: number, next: T): T[] {
  return items.map((item, itemIndex) => (itemIndex === index ? next : item));
}

export function removeAt<T>(items: T[], index: number): T[] {
  return items.filter((_, itemIndex) => itemIndex !== index);
}
