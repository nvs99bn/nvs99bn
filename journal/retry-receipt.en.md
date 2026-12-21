---
{
  "title": "The second tap is a different kind of request",
  "summary": "A cashier taps Pay, loses the response and restarts the app. What should the phone remember before the next tap?",
  "topic": "lessons",
  "date": "2026-12-21",
  "updated": "2026-12-22",
  "status": "published",
  "flow": "checkout",
  "note": "checkout-retries"
}
---

I work on Flutter apps and review changes across OneXAPIs projects. To explain how I’d review a checkout change, I wrote a small Python ledger that anyone can run locally. It lets me lose a response on purpose.

In this example, order 42 costs 120,000 VND. The phone saves attempt A42 before sending the request. The cashier sees a spinner. Try sending the request again, then try changing the amount to 125,000 VND.

{{demo}}

## What should the cashier see?

Disabling the button protects the current screen. Closing the app removes that protection. When the cashier reopens order 42, I want the app to recover A42 and ask what happened to that attempt.

| What the service knows | What the app can offer |
| --- | --- |
| Receipt R17 exists for A42 and the same purchase | Show or reprint R17 |
| The payment provider has yet to confirm the outcome | Show a pending status and a way to check again |
| A42 was recorded for a different amount | Show the discrepancy and ask the cashier to review the order |

A new amount deserves particular care. A correction to the order doesn’t tell us whether the original payment went through. I’d settle that question before enabling another collection.

## Where I put the guard in the example

In the [Python ledger](https://github.com/nvs99bn/nvs99bn/blob/main/examples/checkout.py), the database enforces uniqueness on the store and attempt together. The insert handles a collision at the point where two workers could race.

```sql
INSERT INTO receipts (store, attempt, sale, amount)
VALUES (?, ?, ?, ?)
ON CONFLICT (store, attempt) DO NOTHING
```

The next line matters as much as the insert. The code reads the recorded sale and amount, checks both against the request and raises a conflict if either differs. Simply returning the previous receipt would make a corrected order look paid at the wrong price.

## Try losing the response

From the root of the public portfolio repository, run the sample. It creates a temporary SQLite ledger, discards the first result and reconnects.

```bash
python examples/checkout.py
```

Look for `created again = False` on the second attempt. The script uses its own sample IDs and tests a change to 130,000 VND. Its evidence stops at the local receipt. A real payment integration also needs a provider reference and a way to reconcile an uncertain result before the cashier can safely try again.

## A restart test for Flutter on iOS and Android

I’d run the same scenario on both platforms with a fake checkout API. Let the server commit receipt R17, hold its response, then terminate the app process. A widget rebuild alone leaves in-memory state alive and misses this failure.

On a cold start the app should find A42 in durable storage, scoped to the store and order. I’d open order 42 while offline first. The screen should show that confirmation is pending and keep the cashier from starting a second charge. Once connected, the app can look up A42 and display R17.

One more test catches a race. Switch to order 43 before the lookup finishes, then release the response. The app may update the record for 42. The screen for 43 must stay unpaid. I’d assert both the stored result and the visible order number, because a correct ledger can still produce a misleading screen.
