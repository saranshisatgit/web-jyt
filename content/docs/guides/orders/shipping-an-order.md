---
title: "Shipping an order: book a label, or attach one you already have"
sidebar_label: "Shipping an Order"
sidebar_position: 1
---

# Shipping an order: book a label, or attach one you already have

A customer's order is packed and ready to go. The order needs a waybill
(AWB), so the parcel can be tracked and the customer can be told where it is.

There are three ways to get one, and the admin walks you through them one
step at a time.

---

## The three ways

| Way | Use it when | Tracking |
|---|---|---|
| **Book a label** | We book it now with Shiprocket, Delhivery, Blue Dart or DTDC | Comes in by itself |
| **Attach a Shiprocket AWB** | Someone already booked it on Shiprocket's own site | Comes in by itself |
| **Other carrier** | India Post, a local courier, or a Delhivery / Blue Dart / DTDC waybill made on their own site | Nobody tracks it. You mark it delivered by hand |

:::note None of these marks the order shipped on its own
Making a label only tells the carrier a parcel exists. The order counts as
shipped once the parcel is handed over. The **Other carrier** way has a tick
box for that. For the other two, mark it shipped on the order as usual.
:::

---

## 1. Open Book a shipment

Open the order in the admin. On the **Carrier shipment** card, click
**Book a shipment**.

![The Carrier shipment card on an order](/img/guides/shipping-an-order/01-order-book-a-shipment.png)

---

## 2. Step 1: choose how

Pick one of the three ways and click **Continue**. The steps along the top
change to match. **Back** takes you to the previous step, and you can click
any earlier step at the top to jump back to it.

![Step 1: How](/img/guides/shipping-an-order/02-step1-how.png)

---

## 3a. Book a label

### Parcel

| Field | What to put |
|---|---|
| **Carrier** | Shiprocket, Delhivery, Blue Dart or DTDC. For an order going abroad, only the carriers that ship abroad are offered |
| **Weight (g)** | Weigh the packed parcel. Left blank, a default weight is sent, which may not match the parcel and can change the charge |
| **Length, Width, Height (cm)** | The box. Fill all three or none |

![Step 2: Parcel](/img/guides/shipping-an-order/03-parcel.png)

Click **Continue**.

### Courier & label

The top line repeats what you entered, for example
"Shiprocket · 800 g · 30×25×5 cm". Check it before you go on.

- **Compare couriers** (Shiprocket only) shows each courier's price and
  days. It is optional: skip it and Shiprocket picks one.
- **Generate label** books the waybill. This is a real booking with the
  carrier.

![Step 3: Courier & label](/img/guides/shipping-an-order/04-courier-and-label.png)

### After the label: book the pickup

A waybill does not bring a courier to the door. Once the label is made, the
screen changes to show the AWB with a **Pickup date**, a time and
**Schedule pickup**. Book the pickup there. You can also come back to it
later from **Book a shipment** on the order.

If the label was a mistake, **Cancel waybill** on the same screen cancels it
with the carrier. A pickup is a separate booking: cancelling the waybill
does not cancel it.

---

## 3b. Attach a Shiprocket AWB

For a parcel someone already booked on Shiprocket's own site. Type the AWB
and click **Attach**. We look it up on Shiprocket and tracking comes in as if
we had booked it.

![Step 2: Shiprocket AWB](/img/guides/shipping-an-order/05-shiprocket-awb.png)

Only Shiprocket numbers work here. Any other number is refused: go **Back**
and choose **Other carrier**.

---

## 3c. Other carrier

For India Post, a local courier, a counter booking, or a Delhivery, Blue
Dart or DTDC waybill that was made on the carrier's own site.

| Field | What to put |
|---|---|
| **Carrier** | The carrier's name, as the customer should see it, for example "India Post" |
| **AWB / tracking number** | From the receipt or waybill |
| **Tracking link** (optional) | A page where the customer can follow the parcel. Must start with `https://` |
| **The parcel is handed over: mark it shipped** | Tick it only once the parcel has left |
| **Email the customer their tracking** | Shows once you tick "mark it shipped". On by default. Untick it if the customer already has the details |

![Step 2: Other carrier details](/img/guides/shipping-an-order/06-other-carrier.png)

Click **Attach AWB**.

:::caution Nobody tracks these for you
We do not check the number with the carrier, and nothing polls India Post or
a local courier. When the parcel arrives, open the order and mark the
fulfilment **delivered** by hand.
:::

---

## Quick answers

**The Attach button refuses my AWB.** It only knows Shiprocket. Use
**Other carrier**.

**I booked the label but no courier came.** Book the pickup: open
**Book a shipment** again and click **Schedule pickup**.

**The customer didn't get a tracking email.** On **Other carrier**, the email
goes only when "mark it shipped" and "Email the customer" are both ticked.

**The order shows "No items to fulfill".** Everything on the order is
already in a shipment. Check the fulfilments on the order page.
