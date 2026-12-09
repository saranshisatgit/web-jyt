# Partner Subscription Plans

Partners are assigned subscription plans that control access to features.

## Plans

| Plan (slug) | Price | JYT's share |
|------|-------|----------|
| **JYT takes the payment** (`starter`) | Free | 2% + 15%, taken from the payout |
| **Your own payment account** (`growth`) | ₹1,000/month | 15% on JYT-brought sales, on the monthly bill |
| **Your own payment account (yearly)** (`growth-yearly`) | ₹10,000/year | Same, on the monthly bill |

All new partners are auto-assigned **JYT takes the payment**. The producer
tools (`features.producer`) come only with the paid plans.

Simple, Pro, Max and Enterprise are switched off.

> What a partner pays on a paid plan, and when, is explained for partners in
> [Your plan and your monthly bill](./plan-and-monthly-bill.md).

## Managing Plans (Partner Dashboard)

1. Go to **Settings > Plan & Billing**
2. View your current plan, billing period, and payment status
3. Click **Upgrade** on any plan card to switch
4. Paid plans can be canceled from this page

## Payment Providers

The system automatically selects the payment provider based on the partner's region:
- **India (INR)** — PayU
- **International** — Stripe

## Admin Management

### Seed Plans (first-time setup)

```bash
npx medusa exec src/scripts/seed-partner-plans.ts
```

This is idempotent — running it again skips existing plans.

### Assign a Plan to a Specific Partner

Edit the constants at the top of `src/scripts/assign-plan-to-partner.ts`:

```typescript
const PARTNER_HANDLE = "partner-handle"
const PLAN_SLUG = "growth"  // starter | growth | growth-yearly
const PAYMENT_PROVIDER = "payu"  // payu | stripe | manual
```

Then run:
```bash
npx medusa exec src/scripts/assign-plan-to-partner.ts
```

### Record a Payment (Admin API)

```bash
POST /admin/partner-subscriptions/:id/payments
{
  "amount": 1000,
  "currency_code": "inr",
  "provider": "payu",
  "provider_reference_id": "payu_txn_123"
}
```

This extends the subscription by one period of the plan (a month, or a year on a yearly plan).

### View Payment History (Admin API)

```bash
GET /admin/partner-subscriptions/:id/payments
```

## Automatic Renewal

A daily scheduled job (`check-subscription-expiry`) runs at midnight:
1. **Free plans** — auto-renewed, ₹0 payment recorded.
2. **Paid plans at their renewal date** — roll into the next period (by the
   plan's interval) and record the renewal as a **pending** payment. The
   monthly bill collects it. The subscription is tagged
   `metadata.billing = monthly_bill`.
3. **Legacy past-due plans** (from before the monthly bill) — expired 7 days
   after their period end.

## Monthly Bill (admin)

- **On the 1st** (`generate-partner-bills`, 09:00 IST) every paid-plan partner
  gets one bill for the month before: pending renewals in that month + 15% on
  fees from sales they collected on their own account − offers − what JYT owes
  them (held back as an adjustment credit). The bill is emailed with a PayU link.
- **Daily** (`chase-partner-bills`): reminder at 10 days, overdue at 14 (plan
  `past_due`), ended at 21 (plan `expired`). Paying switches the plan back on.
- Preview any month by hand: maintenance job **Generate monthly partner bills**
  with `run_at` (e.g. `2027-01-01` bills December 2026). Apply saves; `send`
  also emails.
- Kill switch: `PARTNER_BILLS_DISABLED=1`.

| Endpoint | Method | Description |
|---|---|---|
| `/admin/partners/:id/billing` | GET | The partner's bills and offers |
| `/admin/partners/:id/billing/:billId/send` | POST | Email the bill now (`{"preview": true}` sends nothing) |
| `/admin/partners/:id/billing/:billId/mark-paid` | POST | Paid by bank: `{"reference": "UTR…"}` (required) |
| `/admin/partners/:id/billing-offers` | POST | Grant an offer: `kind` (`free_plan_months`, `fees_percent_off`, `fixed_off`), `value`, `reason`, optional `bills`, `expires_at`, `once_key` |
| `/admin/partners/:id/billing-offers/:offerId/cancel` | POST | Stop an offer before it is used |

A visual flow can grant an offer with **Trigger workflow →
`grant-partner-billing-offer`** (same fields plus `partner_id`). Give it a
`once_key` such as `ten-runs-2-free`, so the flow firing again never grants a
second one.

## Data Model

```
PartnerPlan (name, slug, price, currency, interval, features)
  └── PartnerSubscription (status, payment_provider, period_start/end)
        └── SubscriptionPayment (amount, provider, provider_ref, paid_at)
              └── Partner (via module link)
```

## API Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/admin/partner-plans` | GET | Admin | List all plans |
| `/admin/partner-plans` | POST | Admin | Create a plan |
| `/admin/partner-plans/seed` | POST | Admin | Seed default plans |
| `/admin/partner-plans/:id` | GET/PUT/DELETE | Admin | Manage single plan |
| `/admin/partner-subscriptions` | GET/POST | Admin | List/create subscriptions |
| `/admin/partner-subscriptions/:id` | GET/DELETE | Admin | View/cancel subscription |
| `/admin/partner-subscriptions/:id/payments` | GET/POST | Admin | Payment history/recording |
| `/partners/subscription` | GET | Partner | Current plan + available plans |
| `/partners/subscription` | POST | Partner | Subscribe/upgrade |
| `/partners/subscription` | DELETE | Partner | Cancel subscription |
