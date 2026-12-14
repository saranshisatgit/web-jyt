---
title: "Shipping an order: our courier or your own"
sidebar_label: "Shipping an Order"
sidebar_position: 4
---

# Shipping an order: our courier or your own

A buyer orders a swatch set from your store. It is packed and ready. Now you
choose how it travels: **we book a courier for you**, or **you book one
yourself**.

This page shows both, what we check before booking, and what a booked parcel
costs you.

---

## The idea in one line

**Pick who ships, weigh the box if we book the courier, and the courier's
charge comes off your payout.**

| You pick | Who books the parcel | Who pays the courier |
|---|---|---|
| **Delhivery** | JYT, on our Delhivery account | You, from your payout |
| **Shiprocket** (the cheapest courier) | JYT, on our Shiprocket account | You, from your payout |
| **Self-ship** | You | You, directly |

The buyer's shipping charge is a flat price at checkout. The real courier
price depends on the weight and where the parcel goes, so the two are rarely
the same.

---

## 1. Open the order and click "Create fulfillment"

In the partner app, open **Orders**, open the order, and click
**Create fulfillment**.

## 2. Choose how it ships

The **Shipping method** list names the carrier: **Delhivery**, **Shiprocket**
or **Self-ship**. The buyer's own pick is marked **(buyer's choice)**. You
can choose another one. Return options are not in this list.

![The shipping method list names the carrier](/img/guides/shipping-with-our-courier/01-method-list-carrier-names.png)

Hover over the **ⓘ** beside the list to see who books the parcel, who pays
for it, and the option's name in your store.

![The ⓘ explains the chosen method](/img/guides/shipping-with-our-courier/01b-method-tooltip.png)

## 3. Weigh the packed box (when we book the courier)

When you pick a courier we book, a **Parcel** step appears. Put in the
weight of the **packed** box in grams, and its size in centimetres.

- If a product in the box has **no weight of its own**, the weight is
  required. The app says which product.
- If every product has a weight, the box weight is filled in for you. Change
  it if the packed box weighs more.

![The parcel step asks for the weight](/img/guides/shipping-with-our-courier/02-parcel-weight-needed.png)

If you click **Create fulfillment** without a weight, the app stops and asks
for it:

![Weight is required](/img/guides/shipping-with-our-courier/03-weight-required-error.png)

**Why it matters:** the courier prices the parcel on its weight and box size.
A guessed weight means a wrong charge, and the courier can bill the
difference later.

When you choose **Self-ship**, there is no parcel step. You give the courier
the weight yourself. See [Self-ship: add the tracking number](#self-ship-add-the-tracking-number)
for what comes next.

![Self-ship has no parcel step](/img/guides/shipping-with-our-courier/04-self-ship-no-parcel-step.png)

## 4. We check the address before booking

Before we call the courier, we check the buyer's details:

- a phone number (a valid 10-digit Indian mobile, for parcels inside India)
- the street and city
- a 6-digit PIN code
- the parcel weight

If anything is missing, nothing is booked and the app tells you what to fix:

![A missing phone stops the booking](/img/guides/shipping-with-our-courier/05-no-phone-refused-in-words.png)

**What to do:** ask the buyer, or tell us and we add it to the order's
shipping address. Then click **Create fulfillment** again.

Couriers need the phone to call the buyer on delivery. Before this check,
a missing phone came back from Delhivery as "An internal Error has
occurred", which told nobody what was wrong.

## 5. Book it

With the weight in and the address complete, click **Create fulfillment**.

![Ready to book](/img/guides/shipping-with-our-courier/06-parcel-filled.png)

The parcel is booked and the order shows as **Fulfilled**. When the courier
collects the box, mark it shipped as usual.

![The order after booking](/img/guides/shipping-with-our-courier/07-booked-order-page.png)

## 6. What it costs you

When we book the courier, its price for that parcel comes off your payout.
Open the order, and **Your payout** shows it as **Platform shipping**.

![The courier charge on your payout](/img/guides/shipping-with-our-courier/08-payout-after-freight.png)

An example, on the "JYT takes the payment" plan:

| | Amount |
|---|---|
| Order total (₹500 swatch set + ₹68.94 shipping the buyer paid) | ₹568.94 |
| Platform commission (2% payment + 15%) | − ₹96.72 |
| Platform shipping (Delhivery, 420 g, Bishnupur to Mumbai) | − ₹85.00 |
| **You receive** | **₹387.22** |

The courier price is Delhivery's own rate for that route and that weight.
On Self-ship, nothing is taken for shipping: you pay your courier directly.

---

## Self-ship: add the tracking number

On **Self-ship** you book any courier yourself (India Post, DTDC, a local
courier). Then you tell us the tracking number, so the buyer can follow the
parcel.

**1. Create the fulfillment.** Pick **Self-ship** and click
**Create fulfillment**. No weight is asked.

![Self-ship chosen](/img/guides/shipping-with-our-courier/09-self-ship-form.png)

**2. Book your courier**, and keep the tracking number (AWB) from the
receipt.

**3. Click "Mark as shipped".** The order now shows the fulfillment as
**Awaiting shipping**, with no tracking yet.

![Awaiting shipping, with the Mark as shipped button](/img/guides/shipping-with-our-courier/10-self-ship-awaiting-shipment.png)

**4. Skip the Carrier step.** That step is for our couriers. Click
**Continue**.

![The Carrier step: click Continue](/img/guides/shipping-with-our-courier/11-mark-shipped-carrier-step.png)

**5. Add the tracking number.** Click **Add tracking number**, type the
courier's tracking number, and paste its tracking link if you have one.
Click **Mark as shipped**.

![The tracking number entered](/img/guides/shipping-with-our-courier/12-tracking-number-entered.png)

The fulfillment shows **Shipped** with the tracking number, and the buyer
gets an email with it (unless you turned **Send notification** off).

![Shipped, with the tracking number](/img/guides/shipping-with-our-courier/13-self-ship-shipped-with-tracking.png)

When the buyer has the parcel, click **Mark as delivered**.

---

## Common questions

**The buyer paid ₹68.94 for shipping but I was charged ₹85. Why?**
The buyer pays a flat price at checkout. The courier charges for the real
weight and distance. Set your store's shipping price close to what your
parcels usually cost.

**Can I ship by courier even if the buyer chose another option?**
Yes. Pick a different method in step 2. The app warns you that it differs
from the buyer's pick.

**My product has a weight. Do I still need to weigh the box?**
No. The weight is filled in from your products. Check it against the packed
box, which is usually a little heavier.

**I shipped it myself but forgot the tracking number. Can I add it later?**
Yes, as long as you have not clicked **Mark as shipped** yet. Book first,
then do step 5 with the number in hand.

**Where do I fix a buyer's phone or address?**
Tell us on WhatsApp or by email with the order number. We update the order's
shipping address and you book again.

Related: [Getting paid](/docs/guides/partner-portal/getting-paid), [Drop-ship orders](/docs/guides/partner-portal/drop-ship-orders).
