<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/dawn/dark-wordmark.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/dawn/light-wordmark.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/dawn/dark-flight.gif">
  <img src="assets/dawn/light-flight.gif" width="226" alt="VSean">
</picture>

# Hi, I’m Văn Sơn

[Quick view](https://vsean.dev/overview) · [Architecture Explorer](https://vsean.dev/engineering) · [Engineering blog](https://vsean.dev/blog)

**Full-stack Developer at OneXAPIs**

I build ERP software and mobile apps at OneXAPIs. I design systems, write code and help other developers solve problems.

Based in Bắc Ninh, Vietnam (UTC+7). I’m open to on-site, hybrid or remote roles in Hanoi. Elsewhere in Vietnam, I prefer remote work but can consider exceptional offers. For international roles, I work fully remotely from Vietnam. [Email me](mailto:hello@vsean.dev).

[Portfolio](https://vsean.dev/) · [LinkedIn](https://www.linkedin.com/in/s%C6%A1n-nguy%E1%BB%85n-27a12a283/) · [Retry-safe checkout](https://vsean.dev/checkout-retries)

[English CV (PDF)](https://vsean.dev/VSean-CV.pdf)

## Product development at OneXAPIs

I gather requirements directly from customers for HR and manufacturing. [OneXEOS](https://onexeos.com/vi) reports that more than 1,500 businesses use the platform. I helped build the ERP foundation in 2024 and continued improving it in 2025 and 2026. My recent work helps production teams trace parts and payroll staff review overtime. I also build chatbot search, MCP connectors, Flutter apps for iOS and Android, and internal chat.

Dates show when I first worked on each area. I continued improving these features after release.

- **[AWS](https://vsean.dev/#eventbridge-billing) · May 2023** — I worked on Cognito sign-in, IAM policies and Lambda APIs. I built S3 uploads, connected DynamoDB Streams to SQS, scheduled reminders with EventBridge and used Step Functions execution data to verify order sync.
- **[ERP and integrations](https://vsean.dev/#platform-sync) · Jan 2024** — I helped build core ERP features for permissions, product variants and inventory. I synced supported data across platforms, including products, images, prices, customers, orders and stock.
- **[AI chatbot](https://vsean.dev/#vietnamese-search) · May 2025** — I connected an AI chatbot to CRM records and built Vietnamese document search. I later added answer quality checks, handoff to staff and AI usage reports.
- **[Production](https://vsean.dev/#manufacturing) · Mar 2026** — I built production stock entries and unit conversions, tracked scrap and yield loss, and linked component serials to finished units. I also worked on BOM approvals and material planning.
- **[HR](https://vsean.dev/#hr-payroll) · Apr 2026** — I integrated attendance devices from multiple vendors, synced shift assignments and flagged missing clock entries. My payroll work covers allowances, salary advances, payslip exports and approvals for earnings.
- **[Mobile](https://vsean.dev/#checkout-retries) · Aug 2026** — I worked on Flutter retail apps and [OneXEOS](https://vsean.dev/#employee-app), a multi-purpose employee app centered on HR and chat, with sales, approvals, tasks and warehouse operations.
- **[MCP](https://vsean.dev/#mcp-permissions) · Oct 2026** — I built MCP tools for HR, orders, inventory, accounting and integrations. I carried user permissions into each session, logged tool calls and linked revocation to ERP access.
- **[Chat](https://vsean.dev/#internal-chat) · Nov 2026** — I built internal chat across web and mobile, from department channels, search and notifications to pinned messages, unread summaries, away replies and in-chat file previews.

## Personal project

[Daily Run](https://vsean.dev/project-daily-run) is a daily briefing for Vietnamese readers with an optional bilingual view. I use Cloudflare Workers, Workers AI and KV to select stories, preserve links to the original sources and archive each edition. [Open Daily Run](https://daily-run.nvs99bn.workers.dev/)

## How I automate development workflows

I designed a shared [AI-assisted ticket workflow](https://vsean.dev/ticket-workflow) for web, API and mobile development. After a person approves the specification, an agent can implement the change, open a pull request, monitor CI and attach test results to the ticket. The reviewer can check the evidence against the exact commit before accepting the work.

I automated release checks and release notes across web, API and mobile repositories, with a separate path for urgent fixes.

## How I review a checkout change

A cashier loses the response after pressing Pay. I worked on preserving the pending attempt in Flutter and recognizing its key in the Python checkout API. Here’s how I would guide a developer through the review. How does the cashier recover if the app closes before the answer arrives?

[Read the design review](https://vsean.dev/checkout-retries#leadership) · [Inspect the Python example](./examples/checkout.py) · [Read the five checkout tests](./examples/test_checkout.py)

Run this standalone example from the repository root with Python 3.10 or later. It uses only the standard library and a temporary SQLite file.

```sh
python examples/checkout.py
python -m unittest discover -s examples
```

The demo drops the first reply, reconnects and retries. The final line should read `Receipts stored: 1`. The tests also submit four requests at once, change the amount, and check that separate stores can reuse an attempt ID. This models receipt creation with sample data. It never contacts a payment provider.

## Try it yourself

Open the [manufacturing example](https://vsean.dev/#demo-manufacturing). Find the part behind a finished serial, mark the unit for repair and look up an unknown serial. The examples run in your browser with fictional data.

[Read the mapping example](./examples/sync_example.py) · [See the tests](./examples/test_sync.py)

```sh
python examples/sync_example.py
```

## Engineering notes

Each note covers how the feature evolved and includes an example with sample data.

- May 2023 · [AWS infrastructure, queues and scheduling](https://vsean.dev/eventbridge-billing)
- Jan 2024 · [Core ERP features and platform integrations](https://vsean.dev/platform-sync)
- May 2025 · [AI chatbot and Vietnamese document search](https://vsean.dev/vietnamese-search)
- Mar 2026 · [Manufacturing from planning to repair](https://vsean.dev/manufacturing)
- Apr 2026 · [HR from attendance to payroll](https://vsean.dev/hr-payroll)
- Aug 2026 · [Flutter and employee apps across iOS, Android and web](https://vsean.dev/checkout-retries)
- Oct 2026 · [MCP connectors and ERP access](https://vsean.dev/mcp-permissions)
- Nov 2026 · [OneXEOS internal chat for shift handovers](https://vsean.dev/internal-chat)

## How I work

I joined OneXAPIs in May 2023 and started mentoring colleagues in mid-2024 as the team grew. I review code across all OneXAPIs projects. I work with colleagues on architecture, implementation and testing, and participate in interviews.

I like to ask customers to walk me through the task that takes too long. I compare options with teammates, build a first version and follow the feature through release. Some of my most useful lessons have come from investigating what went wrong afterwards.

**Tools I use** · Python, TypeScript, React, Flutter, AWS, MongoDB, Redis and NATS

**Education** · Engineer’s Degree in Information Technology, Hanoi University of Science and Technology (HUST) · K62

Outside work, I enjoy One Piece and League of Legends.
