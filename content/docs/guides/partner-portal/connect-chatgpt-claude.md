---
title: "Use JYT from ChatGPT or Claude"
sidebar_label: "ChatGPT and Claude"
sidebar_position: 20
---

# Use JYT from ChatGPT or Claude

You can connect your JYT partner account to ChatGPT, Claude and other AI
apps that support connectors. After that you can ask in plain words:
"which orders do I still have to ship?", "what is in stock at my
warehouse?", "add a 2 m variant to my kala cotton".

The AI app sees the same account you see in the partner app. Nothing more.

---

## The idea in one line

**Paste one address, sign in once with your partner login, press Allow.**

The address is:

```
https://v3.jaalyantra.com/mcp/partner
```

You do not need a key or a code from us. You sign in on a JYT page, with
the same email and password you use for the partner app.

---

## Connect ChatGPT

1. Open **Settings**, then **Apps & Connectors**.
2. Turn on **Developer mode** (under Advanced) if you do not see an option
   to add your own connector.
3. Choose **Create** (or **Add custom connector**).
4. Give it a name, for example "JYT".
5. Paste the address above as the server URL.
6. For authentication choose **OAuth**.
7. Press **Connect**. A JYT sign-in page opens.
8. Sign in with your partner email and password, then press **Allow**.

Menu names in ChatGPT change from time to time. Look for "connector",
"app" or "MCP server" if the names above do not match.

## Connect Claude

1. Open **Settings**, then **Connectors**.
2. Choose **Add custom connector**.
3. Give it a name, for example "JYT".
4. Paste the address above.
5. Press **Connect**. A JYT sign-in page opens.
6. Sign in with your partner email and password, then press **Allow**.

## Other AI apps

Any app that supports **remote MCP servers with OAuth sign-in** can connect
the same way. Add a server, paste the address, and sign in when the JYT
page opens.

An app that only lets you paste a fixed key or token cannot connect. Your
partner app login token is not accepted here either. Only the sign-in and
Allow step works.

---

## What you can ask for

The AI app gets the same tools as the assistant inside the partner app.

| Area | Examples |
|---|---|
| **Orders** | List and open orders, see line items and your fee, fulfil, add tracking, returns and claims |
| **Products** | List, add and edit products, variants, prices, options, categories, collections, tags, HSN codes |
| **Stock** | See and set stock at your warehouse, reservations, raw materials |
| **Designs** | Open designs, see and recalculate cost, log material used, add photos |
| **Production** | See runs, accept, start and finish a run, send pieces to the next stage, confirm pieces or material received |
| **Inventory orders** | See and start inventory orders, courier rates, mark ready, ship |
| **Quotes** | See quotable designs, check a quote is ready, send or revoke a quote, answer enquiries |
| **Your store** | Store details, regions, shipping options, pages and blocks of your storefront, domain |
| **Customers** | List, add and edit customers and groups |
| **Money** | See payments, payment submissions, payable runs and inventory orders, credits |
| **Makers** | Search makers, see their samples and rates, manage your own samples and rates |

---

## What it asks you before doing

Reading is always allowed. Anything that **changes** your data asks you to
confirm first, the same as the assistant in the partner app.

Take extra care with actions that reach other people or cannot be taken
back:

- **Sending pieces or material to a maker**, and confirming what arrived.
  These move stock and tell the other side.
- **Cancelling an order, refunding or capturing a payment.**
- **Completing a production run.** This is final.
- **Sending a quote.** The buyer gets it.

Read what the AI says it will do before you say yes. If it is not what you
meant, say no and ask again in other words.

---

## What it cannot do

- It cannot see another partner's orders, designs, runs or stock.
- It cannot reach the JYT admin side.
- It cannot stay connected for ever on one sign-in. If the AI app says it
  lost access, connect again and sign in.

---

## See and disconnect apps

In the partner app, open **Settings → Connected apps**.

- The page shows the address to copy.
- It lists every AI app you have allowed.
- Press **Disconnect** next to an app to stop its access. It stops on the
  very next request.

Disconnect an app if you no longer use it, if you lose the device it was
on, or if someone else had access to that AI account.

---

## If two-step sign-in is on

If your account has two-step sign-in, the JYT page asks for your code after
your password, before the Allow step. Access is never given on a password
alone.

---

## If it does not connect

| What you see | What to try |
|---|---|
| The AI app says it cannot reach the server | Check the address has no space or extra letter. It must end in `/mcp/partner`. |
| No sign-in page opens | Choose **OAuth** as the authentication type, not "none" or "API key". |
| "Wrong email or password" | Use your partner app login. Reset the password in the partner app if needed. |
| It connected but answers "not found" for an order | The order belongs to another partner, or to a store that is not yours. |
| It worked before and now asks to sign in | Access ran out or was disconnected. Connect again. |

Still stuck? Write to us with the name of the AI app and what the screen
said.
