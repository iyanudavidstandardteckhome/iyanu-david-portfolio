# Big Farmer USA — International Store Demo

A standalone storefront concept for Big Farmer USA, designed separately from the existing farm-information website. It demonstrates a polished retail path and a quote-first wholesale path for an international fresh-produce business.

## What is included

- Independent responsive storefront with its own catalog, navigation, cart dialog and buyer-brief form.
- Retail sample packs with adjustable quantities and a simulated checkout confirmation.
- Wholesale product selection that continues into a non-binding buyer-brief preview.
- Market previews for the United States, France, Germany, Luxembourg, the United Kingdom and Ghana.
- Static illustrative currency conversions. No live FX, order, inventory, payment or quote service is connected.
- Twelve curated sample products with illustrative photos, descriptions, pack sizes and general food information.
- Accessibility basics including semantic sections, keyboard focus, a skip link, labeled controls, a mobile navigation toggle, a native dialog and live status announcements.

## Preview locally

From the parent project folder, run:

```powershell
python -m http.server 8000 --directory .\big-farmer-international-store
```

Open `http://localhost:8000`. The site is static HTML, CSS and JavaScript; there is no package installation or build step.

## Publish as its own site

Deploy the contents of this folder as a new site. Keep `index.html`, `styles.css` and `app.js` together at the deployment root. This project is independent of the existing site's files and does not include that site's private lead-form configuration.

## Demo limits and research references

This is a portfolio demo, not a live farm, supplier, exporter or retailer. California is a user-provided origin scenario. Product names, photography, prices, sale packs, market routes, availability, currencies and order totals are illustrative. No checkout or buyer inquiry sends, stores or processes personal information.

Fresh-produce market access depends on the specific crop, origin, destination and current rules. Always confirm eligibility, phytosanitary requirements, food-import rules, taxes, duties, packaging, freight and temperature controls before representing a real shipment.

- [USDA APHIS — Plant exports](https://www.aphis.usda.gov/plant-exports)
- [European Commission — Trade in plants and plant products from non-EU countries](https://food.ec.europa.eu/plants/plant-health-and-biosecurity/trade-plants-plant-products-non-eu-countries_en)
- [UK Government — Import plants and plant products to Great Britain](https://www.gov.uk/guidance/import-plants-and-plant-products-from-non-eu-countries-to-great-britain)
- [FDA — Importing food products](https://www.fda.gov/food/food-imports-exports/importing-food-products-united-states)
- [Shopify — Markets](https://help.shopify.com/en/manual/markets)
- [Shopify — B2B catalogs](https://help.shopify.com/en/manual/b2b/catalogs)
- [Stripe — Localize prices](https://docs.stripe.com/payments/currencies/localize-prices)
