---
{
  "title": "Eight hours worked. Which month gets them?",
  "summary": "A coding agent can write a passing test for either payroll rule. A worked example tells the reviewer which rule someone actually approved.",
  "topic": "ai",
  "date": "2026-12-21",
  "updated": "2026-12-22",
  "status": "published",
  "flow": "ticket",
  "note": "ticket-workflow"
}
---

I gather HR requirements directly from customers and designed an AI-assisted ticket workflow for web, API and mobile development. One place where those responsibilities meet is the moment a ticket becomes specific enough to implement.

Take a fictional request to fix overnight shifts at month end. An employee clocks in at 22:00 on April 30 and out at 06:00 on May 1, local time in Vietnam. Ignore breaks and pay rates. The total is eight hours under either option.

{{demo}}

## The test I’d reject in review

```python
assert april_hours + may_hours == 8
```

That assertion catches lost hours. It would also pass if the implementation put all eight in May. The payroll team could agree on the duration and still disagree with the report.

At this point I’d want the agent to pause and put a question on the ticket. A customer can answer it without reading the code.

> For this shift, should the April report show eight hours and May zero, or should April show two hours and May six? Which report should we compare with when we check the change?

I’d keep that last sentence. A roster grouped by shift start and a payroll export split by calendar day can coexist. Changing a shared helper could accidentally change both screens.

## Turn the answer into a small acceptance table

Suppose the customer confirms that this export splits the shift at midnight in UTC+7. The following rows describe that example policy only.

| Local clock times | April | May |
| --- | --- | --- |
| April 30, 22:00 to May 1, 06:00 | 2 h | 6 h |
| April 30, 22:00 to May 1, 00:00 | 2 h | 0 h |
| May 1, 00:00 to May 1, 06:00 | 0 h | 6 h |

The last two rows split the original shift into adjacent intervals. Together they should reproduce the first row exactly. Counting the midnight boundary twice would break that check.

## What I need when a ticket comes back

In the workflow I built, a person approves the expected behavior before implementation. The agent can then open a pull request and attach test evidence tied to a commit.

For this change, I’d ask for the two report columns, the actual values and the revision that produced them. If someone changes the split rule after the tests run, the earlier result belongs to the earlier revision. That’s the difference between a green check I can see and a result I can use to accept the work.
