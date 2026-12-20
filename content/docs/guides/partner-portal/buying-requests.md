---
title: "Buying requests: getting quotes from suppliers"
sidebar_label: "Buying Requests"
sidebar_position: 11
---

# Buying requests: getting quotes from suppliers

A producer needs 10 Pashmina stoles. They don't know who has them or what
they should cost. A **buying request** asks the right suppliers for them. Each
supplier sends a quote from their own store, and the producer picks one and
pays for it.

---

## The idea in one line

**JYT posts the request for the producer, the suppliers we invite each send a
quote, and the producer accepts one in their app and pays.**

| Step | Who | What happens |
|---|---|---|
| 1. Post the request | JYT | The producer and the invited suppliers can see it. Suppliers get an email |
| 2. Send a quote, or decline | Supplier | Prices come from the supplier's own store, freight included |
| 3. Compare and accept | Producer | Every quote shows items plus freight, the GST, and the total you pay |
| 4. Pay | Producer | At the supplier's shop, or by a payment link JYT emails |

A supplier only ever sees their own quote, never anyone else's.

---

## 1. Post a buying request (JYT admin)

In the admin, open **Orders**, then **Buying requests**, and click
**New buying request**.

![A new buying request](/img/guides/buying-requests/01-admin-new-request.png)

| Field | What to put |
|---|---|
| **Producer** | The partner who needs this and will buy it |
| **Title** | Short and plain, for example "10 Pashmina stoles" |
| **Details** | Size, colour, finish, deadline. Suppliers read this before they quote |
| **Quantity** and **Ships to** | How many, and the country it goes to |
| **Suppliers** | At least one. The producer can't be picked as their own supplier |

Click **Post buying request**. Each supplier you invited gets an email
telling them to open the partner app and quote.

![The request, waiting for quotes](/img/guides/buying-requests/02-admin-request-posted.png)

The right-hand card shows each supplier and what they did: **Invited**,
**Quoted** or **Declined**. Use the **…** menu on that card to invite more
suppliers later.

---

## 2. Send a quote (supplier)

In the partner portal, open **Orders › Quotes & requests**, then
**Buying requests**, and choose **Sent to you** (in the phone app: **Orders**,
then the **Requests** switch). Requests still waiting for you say so.

![Requests sent to a supplier](/img/guides/buying-requests/03-supplier-list.png)

Open one to read what the producer needs. Click **Make a quote**, or
**Decline** if you can't do it.

![A request, from the supplier's side](/img/guides/buying-requests/04-supplier-request.png)

The quote form is the same one you use for any trade quote, with the buyer
already filled in:

1. **Buyer.** Leave the email blank and the quote goes to the producer's own
   email. If no courier rate fits, type the freight in **Freight, quoted by
   hand**.
2. **Products.** Tick the products you are quoting from your store.

   ![Picking the products](/img/guides/buying-requests/05-supplier-pick-product.png)

3. **Quantities.** For each variant, type the quantity and any discount. Leave
   the unit price blank to use your store price.

   ![Quantities and discount](/img/guides/buying-requests/06-supplier-prices.png)

Click **Mint quote**. You don't need to send the producer anything: the quote
appears in their app.

![The quote is with the producer](/img/guides/buying-requests/07-supplier-quote-sent.png)

:::tip If the button does nothing
A red message pops up naming the field to fix, and the form switches to the
tab that field is on.
:::

---

## 3. Compare and accept (producer)

In the partner portal, open **Orders › Quotes & requests**, then
**Buying requests** (in the phone app: **Orders**, then **Requests**). Each request
shows how many quotes came in and the best landed total.

![The producer's buying requests](/img/guides/buying-requests/08-producer-list.png)

Open a request to see every quote: the items, the freight, the **landed
total**, the **GST**, the **total to pay**, and how long the quote is valid.

The GST line reads one of these:

- **+ ₹ amount:** the supplier's prices are before GST, so it is added. The
  total to pay is the landed total plus GST.
- **GST (included):** the prices already include GST. Nothing is added; the
  total to pay is the landed total.
- **None (export):** no GST on an export.
- **Added when you pay:** the quote has no GST figure yet. The payment page
  adds it.

![Quotes for the producer](/img/guides/buying-requests/09-producer-quotes.png)

Click **Accept & pay** on the one you want, then confirm.

![Accepting a quote](/img/guides/buying-requests/10-producer-accept.png)

What happens next depends on the supplier:

- **The supplier has their own shop:** the payment page opens on that shop.
  If your browser blocks it, tap **Open payment page** on the quote.
- **The supplier has no shop of their own:** JYT emails you a payment link.
  The quote says so until the email goes out.

![Accepted, waiting for the payment link](/img/guides/buying-requests/11-producer-link-coming.png)

The amount you accept is the **total to pay**, GST included. The payment page asks for the same amount.

---

## 4. Send the payment link (JYT admin)

When a producer accepts a quote from a supplier with no shop, the admin
notifications show **"… accepted a quote: send the payment link"**.

![The admin alert](/img/guides/buying-requests/15-admin-alert.png)

Open the buying request. Under the accepted quote, click **Send payment
link**.

![Send payment link](/img/guides/buying-requests/12-admin-send-link.png)

The confirm box shows who will be emailed and the amount, with GST.
Nothing is created or sent until you click **Send link**.

![Who gets it, and how much](/img/guides/buying-requests/13-admin-confirm.png)

Sending the link:

- turns the accepted quote into an order on the **supplier's** sales channel,
  at the quoted prices plus the quoted freight, and
- emails the producer a link to pay for that order.

![The link is sent](/img/guides/buying-requests/14-admin-link-sent.png)

**View order** opens the order. **Send again** emails the same link again for
the same order. It never makes a second order.

The producer's quote now shows when the link was sent.

![What the producer sees after the email](/img/guides/buying-requests/16-producer-link-sent.png)

:::caution An email cannot be recalled
Check the amount in the confirm box before you click **Send link**.
:::
