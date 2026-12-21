---
{
  "title": "The stock changed. Then the worker timed out.",
  "summary": "An SQS message reappears after a timeout. How can the next worker tell whether to add three units or leave the stock alone?",
  "topic": "engineering",
  "date": "2026-12-22",
  "status": "published",
  "flow": "aws",
  "note": "eventbridge-billing"
}
---

At OneXAPIs I connected DynamoDB Streams to SQS and configured batch processing and dead-letter queues for indexing and retrieval. One question I use to reason about a retry is where the last worker stopped.

Here’s a simplified stock example to isolate that question. A downstream stock counter starts at 10. Event E7 adds three units. Both a failure before the write and a timeout after it can leave E7 available for another worker.

{{demo}}

## Why a stock count of 13 proves very little

With one event on screen, a human can spot the right answer. A worker might have other receipts arriving at the same time. Seeing 13 could mean E7 succeeded, or that a different delivery also contained three items. The worker needs evidence about **this event**.

I’d carry the original event ID through each delivery. If the same change is sent to the queue again as a new message, the transport can assign it a different message ID. The stock change still has the same identity.

## The order of two writes is a trap

Consider two ways to process E7. Try stopping the worker between the operations in each row.

| First write | Second write | What the retry sees |
| --- | --- | --- |
| Add three | Mark E7 done | No marker. A retry could raise stock to 16. |
| Mark E7 done | Add three | Marker exists. A retry could leave stock at 10. |

For a counter and event record in DynamoDB, I’d put a conditional insert of the event marker and an update of the counter in one transaction. The insert requires the marker to be absent. The marker key includes the consumer so another projection can independently handle the same event.

If the transaction times out, the result is uncertain. A matching committed marker confirms that this consumer applied E7. A different payload under that ID needs investigation. If the marker is absent, retry the same guarded transaction. The condition still protects against a concurrent attempt.

## Before replaying a dead-letter queue

A dead-letter queue gives me time to inspect a failure. It also creates a longer window in which a duplicate can arrive. If markers expire before a later replay, the guard can disappear.

I’d keep a test that sends E7 twice and then sends a distinct E8 for another three units. The expected sequence is **13, 13, 16**. The last step catches a tempting mistake in duplicate detection. Two legitimate deliveries can contain exactly the same quantity.

## Which item should an AWS Lambda retry?

For a second test I’d put three independent stock events in one SQS batch. E7 has already been applied, E8 has a malformed quantity, and E9 is a new delivery. I’d enable partial batch responses on the SQS event source mapping for this example with a standard queue.

| Event | Ledger check | Expected action |
| --- | --- | --- |
| E7 | Same ID and payload | Acknowledge without adding stock |
| E8 | Invalid quantity | Report its SQS message ID as failed |
| E9 | New ID | Apply once and acknowledge |

Two identifiers have different jobs here. I use the business event ID to decide whether stock should move. I return the **SQS message ID** to tell Lambda which delivery failed. If the entire invocation crashes, I still want the ledger to protect E7 and E9 when the batch returns.

For a FIFO queue with ordered updates I’d stop on the first failure and report the failed and unprocessed items. Processing E9 early could apply a later correction before its original entry.

[AWS documentation on handling failures in SQS batches](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)
