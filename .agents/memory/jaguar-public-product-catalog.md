---
name: Public product catalog
description: The allow-list and data-safety boundary for the JAGUAR SPK storefront product catalog.
---

The public storefront catalog may expose only active products and customer-facing fields: id, name, category, description, and price. Never expose stock quantities or units, private image/object paths, or member data. Keep the public interface additive and read-only; do not change database schema or existing business data to provide it.

**Why:** the user approved connecting storefront prices and items to Owner-managed products without changing member, inventory, or other operational records.

**How to apply:** make the public storefront consume the allow-listed catalog. Keep inventory, image retrieval, and member details behind the existing authorized workflows.

Customer order requests from the member card should be composed for LINE OA. The storefront may show an order total and a point estimate, but it must not record sales, deduct stock, or write points; the shop confirms delivery terms and records the actual sale.

**Why:** the owner chose LINE as the order-confirmation step, and the existing customer catalog is read-only while staff POS remains responsible for actual sales.

**How to apply:** build customer order lists from active public catalog fields, label point totals as estimates, and leave fulfillment, stock, and awarded points to the existing shop workflows.
