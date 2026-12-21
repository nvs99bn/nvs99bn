---
{
  "title": "Can an MCP assistant still read payroll after sign-out?",
  "summary": "An ERP user opens a payroll report, then signs out. Follow the next tool call through three different session states.",
  "topic": "ai",
  "date": "2026-12-22",
  "status": "published",
  "note": "mcp-permissions"
}
---

At OneXAPIs I built MCP lookup tools, tested read-only sessions and connected assistant access to ERP session revocation. The question I like to ask in review is what happens when the chat outlives the login.

Here’s a fictional payroll example. A payroll specialist asks for a count of unresolved entries at branch B. The report shows **four**. The specialist signs out of the ERP on another tab and asks the same question again.

## What can the second answer prove?

The assistant might repeat “four” from the conversation. That alone tells me nothing about whether a new read succeeded. I need to see the decision for the second tool call and whether it reached the payroll service.

{{demo}}

## Separate the request from the permission

For this exercise, the user can read a summary for B. They cannot see individual salaries or approve a payroll run. The assistant supplies the branch and period. The server gets the caller’s identity from the authenticated connection and checks the current ERP session.

| Request | Decision | Evidence I’d look for |
| --- | --- | --- |
| Count open entries for B | Allow | One scoped aggregate query |
| Show the names behind that count | Deny | No employee query |
| Count open entries for branch C | Deny | No branch C query |
| Count for B after revocation | Deny | No new payroll read |

A zero is a valid count. Returning zero for a denied request could make someone think the payroll run is ready. I’d give the assistant a separate result for expired access so it can ask the user to sign in again.

## A test that catches a stale answer

I’d keep the same chat open and change the fixture from four entries to five using a separate test account. Then I’d revoke the first session, wait for confirmation and repeat the lookup. I’d check three things.

1. The new request carries a different call ID and receives an access error.
2. The payroll service receives no query for that call. A cached report must pass the same permission check before it can be returned.
3. After a fresh sign-in with the original permission, the query returns five.

Revocation stops future reads. It cannot take back information already shown in the chat. That’s why I’d return only a count when a count answers the question.
