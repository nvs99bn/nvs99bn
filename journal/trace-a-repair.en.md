---
{
  "title": "Which motor went into unit U18?",
  "summary": "Two machines share a bill of materials. A supplier flags one batch of motors. Should the workshop call back both machines?",
  "topic": "product",
  "date": "2026-12-21",
  "updated": "2026-12-22",
  "status": "published",
  "flow": "factory",
  "note": "manufacturing"
}
---

I gathered manufacturing requirements directly from customers at OneXAPIs. One part of my work connected component serials to finished units through manufacturing orders. That link becomes particularly useful months later, at the repair desk.

Here’s a fictional repair case. The label on a returned machine reads U18. Its motor label is scratched beyond recognition. The supplier wants us to check motors from lot L07. Compare the two machines, then remove a serial from the records.

{{demo}}

## A stock count can be right and still leave the question open

A bill of materials (BOM) calls for one type M motor per machine. Both machines meet the specification. The warehouse issued two motors and production reported two finished units. Every quantity balances.

Now imagine a single order covering both units. Its stock entry lists motors M-103 and M-112. Which one went into U18? Joining everything by manufacturing order produces **four candidate rows for two installations**. Even a perfectly accurate list of serial numbers leaves the repair desk guessing.

The missing fact is the pairing. The moment a technician fits the motor is a good time to capture it. Scanning both labels afterwards may mean opening the housing again.

## What earns a scan on the line?

Each required field costs someone time on every build. I’d start with the question the record must answer.

| Material | Record at consumption | Question it answers |
| --- | --- | --- |
| Motor | Component serial and finished unit | Which machine received M-103? |
| Adhesive | Lot, quantity, unit of measure and order | Which production orders used this lot? |

If a batch of adhesive covers several machines, the second record gives a set of candidates. Narrowing it to an individual unit would require a finer record on the line. That’s a decision to make with the people who will use the trace.

## Test the search in reverse

Search for L07 after removing the link to M-103 in the example. A lookup that follows only complete links can return zero rows. A repair technician might close the investigation on the strength of that result.

I’d start with the two units in scope and retain both in the result, even when a link is missing. Here’s what I’d want the screen to say.

> Checked 1 of 2 machines. U19 used lot L09. U18 still needs a motor serial. Check production entry MO-42.

One last test is a correction. I also worked on reversing serial conversions. After an operator undoes a mistaken pairing, I’d check both directions again. A motor that disappeared from U18’s record should also disappear from the list of current installations for that motor.
