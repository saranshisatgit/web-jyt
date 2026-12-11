---
title: "Dye jobs: sending fabric to a dyer"
sidebar_label: "Dye Jobs"
sidebar_position: 3
---

# Dye jobs: sending fabric to a dyer

Some of our fabric goes out undyed and comes back a colour. Laal goes to the
dyer and comes back Green. A **dye job** keeps track of that trip: what went,
what came back, and what we owe the dyer.

---

## The idea in one line

**Save the fabric first, choose the dyer later. The dyer is paid on the metres
we sent, and only after the dyed fabric passes our check.**

| Step | Who | What happens |
|---|---|---|
| 1. Save a draft | You | Nothing moves, nobody is told |
| 2. Choose the dyer and send | You | The fabric is lent to the dyer, and they get a message |
| 3. The dyer counts it in and dyes it | Dyer | They enter the metres that came out |
| 4. The stock swaps | Automatic | The undyed metres become the dyed colour |
| 5. Check the fabric | You | Pass releases the dyer's pay; fail sends them your note |

---

## Where to find it

Open **Production**, then **Production Runs**, and click **Dye jobs** at the
top. There is also a **Dye jobs** card on the Production page.

![The Dye jobs button on Production Runs](/img/guides/dye-jobs/01-production-runs-button.png)

A dye job is a production run for the dyer. If you open one from the
production runs list, a line at the top says so, with a button back to the
dye job page.

![A dye job's production run](/img/guides/dye-jobs/09-run-note.png)

---

## 1. Save the fabric as a draft

On **Dye jobs**, click **Send fabric to a dyer**.

![Step 1: which fabric is going to be dyed](/img/guides/dye-jobs/02-step1-fabric.png)

| Field | What to put |
|---|---|
| **Fabric** | Search for the undyed fabric |
| **From** | Where it is now. Only places that hold it are listed, with how much is there |
| **Metres to send** | How much goes to the dyer |
| **Note** | Anything the job should remember, for example "for the wedding order" |

Click **Save draft**. You land on the job page.

![A saved draft](/img/guides/dye-jobs/03-draft-saved.png)

:::info A draft is only a note to ourselves
Nothing has moved and no dyer has been told. You can come back to it later,
or click **Discard draft** if the plan changes.
:::

---

## 2. Choose the dyer and send

On the draft, click **Choose dyer and send**.

![Step 2: the dyer and the colour](/img/guides/dye-jobs/04-step2-dyer.png)

| Field | What to put |
|---|---|
| **Dyer** | The partner who dyes it. The fabric goes to their own warehouse |
| **Dye it to** | The colour, for example Green. If the fabric's colour group already has it, that colour is used; if not, it is added |
| **Dyed item** | Leave empty. Only fill it if the fabric has no colour group |
| **Rate per metre** and **Batch fee** | What the dyer charges. Either can be 0, but not both |
| **Bring the dyed fabric back** | Leave it on if the dyed fabric should come home when it is done |

The total pay is worked out as you type: rate × metres sent + batch fee.

![The dyer's pay, worked out](/img/guides/dye-jobs/05-step2-pay.png)

Click **Send to dyer**.

:::warning Sending tells the dyer
The dyer gets a WhatsApp message and a notification in their app with the
metres, the colour and the pay. A message cannot be taken back, so check the
dyer and the pay before you send.
:::

The page now shows the job as **With the dyer**.

![A dye job with the dyer](/img/guides/dye-jobs/06-sent.png)

---

## 3. The dyer counts it in and dyes it

This part happens in the dyer's own app. They:

1. **Count in** the fabric when it arrives. Until then it is still on our
   books where it came from.
2. **Accept** the job and dye it.
3. **Complete** the job and enter how many metres came out.

Some metres are always lost in the vat. That is normal, and it is not taken
off the dyer's pay.

---

## 4. The stock swaps by itself

When the dyer completes the job, the system:

- takes the undyed metres off at the dyer's unit,
- adds the dyed metres there in the new colour, and
- drafts the trip home, if **Bring the dyed fabric back** was on. Count it in
  when it arrives, like any other delivery.

:::caution If it says "Stock not swapped"
This happens when the dyer completed the job before counting the fabric in.
Ask them to count it in, then click **Retry stock swap** on the job page. If
the page says a swap started and did not finish, do not try again: ask for
help first.
:::

---

## 5. Check the fabric, then pay

Look at the dyed fabric: is the colour right, is it even, has it shrunk too
much? The **Quality check** section opens once the dyed metres are counted.

![The quality check, waiting for the fabric](/img/guides/dye-jobs/07-check-waiting.png)

- **Pass** releases the dyer's pay.
- **Fail: redye** needs a note, for example "patchy on one edge". The dyer
  gets your note and redyes at their own cost. Check again when it comes
  back.

Every check is kept in the history on the job page.

The dyer is paid on the metres we **sent**, not the metres that came back.
Pay them from **Payment submissions** once the check has passed. Until then
the pay shows why it is waiting.

---

## Seeing all dye jobs

The **Dye jobs** page lists every job: the dyer, the colour, the metres, the
pay, where it stands, and whether the dyer can be paid yet. Use the filter to
see only drafts, jobs with the dyer, or finished ones.

![The list of dye jobs](/img/guides/dye-jobs/08-list.png)
