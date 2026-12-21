---
title: "Add your products: sizes, colours, prices and stock"
sidebar_label: "Add Your Products"
sidebar_position: 8
---

# Add your products

This guide walks through adding a product that comes in more than one
version, like a stole in two colours or a sari with and without a border.
We use a kala cotton stole from a pit-loom studio as the example.

**Only one piece, one price?** Use [Quick add](/docs/guides/partner-portal/quick-add-product)
instead. It takes about thirty seconds.

---

## 1. Choose Advanced

Go to **Products** and click **Create**. Pick **Advanced**.

![Quick add or Advanced](/img/guides/add-products/01-create-choice.png)

The form has six steps along the top: **Details**, **Organize**, **Options**,
**Variants**, **Spec** and **How it will sell**. You can click **Save as draft**
at any point and finish later.

---

## 2. Details: name, story and photos

| Field | What to put |
|---|---|
| Title | What a buyer would search for: *Kala cotton handwoven stole* |
| Subtitle | One line on what makes it yours: *Hand-spun cotton, natural indigo* |
| Description | Where and how it is woven, the size, how to care for it |
| Media | Drag in your photos. The first one is the cover. Drag the dots to reorder |

**Photos sell handloom.** Shoot in daylight, show the whole piece once and the
weave up close once.

![Details step with photos](/img/guides/add-products/02-details.png)

Click **Continue**.

---

## 3. Organize

Type, collection, categories and tags are optional.

**Shipping profile is already set for you.** Every new product goes on your
partner shipping profile, so your shipping options work for it at checkout.
There is nothing to pick. If you do not have a profile yet, the form says so
and one is made when you save.

**Sales channels**: your online store is already filled in, so the product
will show in your web store.

![Organize step with the shipping profile set](/img/guides/add-products/04-organize.png)

Click **Continue**.

---

## 4. Options: colours, sizes and your own choices

Options are the choices a buyer makes, like colour or size.

**Shared options** are listed at the top: ready-made options such as
**Colour** and **Size**, with their values. Click **Use** next to one. This
turns on variants for you.

![Shared options](/img/guides/add-products/03a-shared-options.png)

For **Colour**, tap the swatches you make. A blue ring shows the ones you
picked, and their names are listed under the swatches. For **Size**, tap the
sizes you make.

**Need a choice that is not shared?** Under **Product options**, click
**Add**, type a name like **Border**, and type each value, pressing Enter
after each one: *Plain*, *Indigo border*.

![Colour from the shared list, Border of your own](/img/guides/add-products/03-options.png)

Every combination becomes a variant. Untick any you do not make. Click
**Continue**.

> **Why use the shared Colour?** It comes with a swatch for each colour, so
> buyers see the colour, not just its name. A colour you type yourself has no
> swatch. Want a colour that is not in the list? Save the product first, then
> add it from the product page under **Options**.

---

## 5. Variants: SKU, price, stock

You now see one row per variant, like a spreadsheet. Double-click a cell to type.

| Column | What to put |
|---|---|
| SKU | Your own short code, e.g. `IL-KALA-NAT`. It is what you will see on orders |
| Managed inventory | Tick it, so the store counts down your stock as orders come in |
| Allow backorder | Tick it if you make to order: buyers can still order at 0 stock |
| Has inventory kit | Tick it if one sale uses stock you already keep, like a 12 m pack cut from your 1 m fabric |
| Stock | How many you have on your shelf now. Only for a version with Managed inventory ticked and no kit (a kit takes its stock from its items). Blank means 0 |
| Price INR | Your price in rupees |

![Variants grid with SKU, stock and prices](/img/guides/add-products/05-prices-and-sku.png)

> **Type your price in the "Price INR" column**, not in a region column like
> "Price India Region". The INR column is your price everywhere in rupees and is
> the one converted for buyers abroad.

### What each stock choice means for your buyer

We tried each choice with a real test order.

| Your choice | What the buyer sees | What happens to your stock |
|---|---|---|
| Managed inventory **off** | Always **Add to cart** | Nothing is counted |
| Managed inventory **on**, backorder off, **Stock** 3 | **Add to cart**, up to 3 | Each order takes one off. At 0 it shows **Sold out** |
| Managed inventory **on**, backorder off, **Stock** blank | **Sold out** until you add stock | Nothing to sell yet |
| Managed inventory **on**, backorder **on** | Always **Add to cart** | Each order takes one off, and the count can go below 0 |
| **Has inventory kit**, with an item and a quantity | **Add to cart** while you hold enough for one sale | One sale reserves the full quantity, e.g. 12 m. With 30 m you can sell 2 |
| **Has inventory kit** ticked, no item picked | **Sold out** | It gets its own stock item at 0, like Stock blank |

> **Two versions using the same kit item share it.** If one allows backorder,
> its orders can use up the stock the other one needs, and that one shows
> Sold out.

If you ticked **Has inventory kit**, an extra step **Inventory kits** appears
after Variants. Pick the item from your own warehouse and how many of it one
sale uses. An item with no quantity is left out when you save.

Click **Continue**.

---

## 6. Spec: how it is made

The **Production spec** tells buyers, and studios who might order from you, how
the piece is made: weave technique, size, length and width in cm, the colours
you work in, and the choices you offer.

![Production spec](/img/guides/add-products/06-production-spec.png)

Fill in what you know and click **Continue**.

---

## 7. How it will sell

The last step shows what a buyer will see before you save. Nothing to fill in.

- **Check before you save** lists anything that will stop a sale: a version that
  will show Sold out, a missing price, a kit with nothing picked, no photo. Click
  **Fix in ...** to jump back to that step.
- **Each variant** shows its price and, in one line, what happens when someone
  buys it.
- **Shop preview** is a simple version of your product page. Click the colours
  and sizes to see which ones can be added to the cart.
- **Where it sells** shows your store and the shipping profile it will use.

![How it will sell](/img/guides/add-products/09-how-it-sells.png)

![Shop preview](/img/guides/add-products/09a-shop-preview.png)

Click **Publish** to put it in your store now, or **Save as draft** to keep it
hidden.

![The published product](/img/guides/add-products/07-product-page.png)

---

## 8. Change how many you have

The **Stock** you typed on Variants is saved at your own warehouse. A version
you left blank starts at 0. To add or change stock later, open the product, and
in the **Variants** section click the **⋯** menu, then **Edit stock levels**. You see one
row per variant and one column per warehouse. Make sure the switch is on, type the number of pieces, and
click **Save**.

![Stock per variant](/img/guides/add-products/08-stock.png)

When an order comes in, the count goes down by itself. You will see it under
**Products → Stock**: **Reserved** is ordered but not yet sent, **In stock** is
what is on your shelf.

---

## Good to know

- **Tax** is worked out at checkout from the buyer's address.
- **Change a price later** from the same **⋯** menu in **Variants**: **Edit prices**.
- **Prices in other currencies** are made for you from your rupee price.
  See [Selling abroad](/docs/guides/partner-portal/selling-abroad).
- **Made to order?** You can still list it. Keep stock at what you can make in
  your usual time, and say how long it takes in the description.

## Next

- [Selling abroad: currencies](/docs/guides/partner-portal/selling-abroad)
- [Take weaving work from other partners](/docs/guides/partner-portal/take-weaving-work)
- [Back to the weaver's map](/docs/guides/partner-portal/weaver-start-here)
