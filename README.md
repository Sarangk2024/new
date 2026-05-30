# Dynamic Pricing UI

Angular 21 standalone application for editing dynamic pricing tiers from structured JSON.

## Features

- Loads `public/Pricing.json` and normalizes nested pricing data into editable UI sections.
- Renders item tiers as columns with price rows for flat pricing and size-based pricing.
- Uses Angular signals for application state and Angular signal forms via `form(this.pricingModel)`.
- Supports adding and removing pricing columns while keeping all rows aligned.
- Edits fixed charges, percentages, tier-based charges, and mixed string/number values such as `quote`, `n/a`, and `dropout`.

## Run

```bash
npm install
npm start
```

Open `http://localhost:4200/`.

## Verify

```bash
npm run build
npm test -- --watch=false
```
