---
title: "Recording a supplier payment you already made from the bank"
sidebar_label: "Paid Outside the System"
sidebar_position: 1
---

# Recording a supplier payment you already made from the bank

You sent a supplier money from the bank: an advance on an order, or the
balance. Now the books have to say so, without counting the money twice and
without sending the supplier a second "you've been paid" message.

This guide is the recipe. The example is a real one: **a ₹42,000 cloth order
with two ₹15,000 advances paid by bank, and ₹12,000 due once the cloth arrives.**

---

## The one rule

:::danger Approve, never Settle
A payout you paid from the bank goes **Draft → Pending → Approved, and stops
there.**

**Settle** (on the Reconciliation tab) is for money the system pays out. On
money you already sent, it:

- records the same amount as paid **a second time**,
- marks the payout **Paid** with today's date, not the day you paid,
- sends the supplier a **"you've been paid" WhatsApp** for money they got days ago.

An Approved payout with the bank payment linked to it is complete. Leave it
there.
:::

---

## Two records, and what each one means

| Record | What it says | Where |
|---|---|---|
| **Payment** | "This money moved": amount, date, bank, reference | Partner page → Payments |
| **Payout** (payment submission) | "This is what we owe, and for what" | Payment Submissions |

A payout on its own is a bill. A payment on its own is money with no bill
attached. The books only call something paid when **a payment is linked to a
payout**.

---

## Recipe

### 1. Record the payment

Partner page → **Record payment**:

- **Amount:** what actually left the bank (₹15,000).
- **Type:** Bank.
- **Date:** the day you paid, not today. A payout's own dates can't be
  changed later, so this date is the one that counts.
- **Reference:** the bank's transaction reference (UTR).
- **Paid to:** the account the money went to, if the supplier has more than one.

Its status should read **Completed**.

### 2. Make the payout

**Payment Submissions → Create payout**, for the supplier:

- Pick the **inventory order** it is for.
- Set the amount to what you paid (₹15,000). For an advance, mark it as an
  advance so the order shows what is still due.
- Save it as **Draft**.
- In the notes, write: *paid by bank on (date), ref (UTR). Do not settle.* The
  next admin will read this.

### 3. Link the payment to the payout

On the partner page's ledger, under the payout, click **Mark ₹15,000 as
settling this payout**.

This is safe: it only joins the two records. It sends nothing and records no
new money.

Check: on **Who to pay**, this order no longer shows as owed.

### 4. Submit it

Open the payout and click **Submit for review**. It moves from Draft to
**Pending**.

### 5. Approve it

Open the payout → **Approve**. In **Pay To**, pick the account the money
actually went to.

:::tip Approve one at a time if the supplier has several accounts
The bulk **Approve** on the payouts list uses the supplier's default account.
If they have several accounts and none is the default, bulk approve fails.
Approve from the payout's own page instead and choose the account.
:::

Approving sends the supplier nothing.

### 6. Stop

The payout now reads **Approved**, and a row for it appears on the
**Reconciliation** tab. **Do not press Settle on that row.** See the rule at
the top of this page.

---

## Checking it worked

On the supplier's payment summary, the order should read:

| | Example |
|---|---|
| Order value | ₹42,000 |
| Billed and paid | ₹30,000 (two advances) |
| Owed now | ₹0 |
| Awaiting receipt | ₹12,000 |

**Awaiting receipt** is the balance. It becomes owed only when someone
**receives** the cloth (counts it in), not when the courier marks the parcel
Delivered. When you pay it, repeat this recipe for the ₹12,000.

---

## Common mistakes

| Mistake | What happens | Fix |
|---|---|---|
| Pressed **Settle** | Money counted twice; supplier gets a second "paid" message | Tell the admin team; the duplicate needs reversing by hand |
| Payment recorded, never linked | Order keeps showing on **Who to pay** | Do step 3 |
| One payment linked to two payouts | Both payouts read as paid; you're short on the books | Unlink it from the wrong one |
| Payment deleted to "undo" it | Deleting removes it and its links for good | Set the payment's status to **Cancelled** instead |
| Payout left as Draft | Harmless; the money still counts as paid | Submit and approve when convenient |
