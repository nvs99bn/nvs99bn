---
{
  "title": "Moving Daily Run without losing a reader’s progress",
  "summary": "The new domain served the right stories. It also greeted a returning reader with zero XP. Here’s how I tested the move.",
  "topic": "building",
  "date": "2026-12-22",
  "status": "published",
  "flow": "",
  "note": "project-daily-run"
}
---

I kept the same Cloudflare Worker and the same archive when I moved [Daily Run](https://run.vsean.dev/) to run.vsean.dev. I could open the latest edition on both addresses. That checked the server half of the move.

For the other half, I tried a short reading session. Select VI + EN, finish one story and earn five XP. Then open the new address in the same browser. Try the three states below with sample data.

{{demo}}

## Two places to look for a missing edition

Daily Run stores editions in Workers KV. A request for the current edition reads `brief:latest`. For an older one, the Worker looks up a date. Both domains can reach those records.

Progress lives in the browser. Each origin has its own `localStorage`, so the new address starts with a separate store, even in the next tab. A reader who sees zero XP can still have the full history at the old address.

That distinction shaped the rollout. I kept the old address working, added a link to the transfer instructions and pointed the canonical URL at the new domain. An immediate redirect would have made it harder to get back to the browser store that holds the reader’s progress.

## The preference my first backup would have missed

The existing backup collected keys starting with `gt-`. XP and the selected theme fit that convention. The language selector uses `brief-mode`. Testing only the score would have missed the problem.

Here’s a small example of the values the export needs to carry. The browser stores all three as strings.

```js
localStorage.getItem('gt-xp')
localStorage.getItem('gt-skin')
localStorage.getItem('brief-mode')
```

I extended the export and import together. On import, the app checks the language value and asks before replacing conflicting entries. A history saved under one key can include several days. Replacing it can overwrite newer activity, so I’d save a copy on both sides if I had already played at the new address.

## Moving your own progress

1. In the browser and profile you used before, open [Backup at the old address](https://daily-run.nvs99bn.workers.dev/growth#transfer) and select **Export JSON**.
2. Open [Backup at the new address](https://run.vsean.dev/growth#transfer) and select **Import JSON**. Use only a file you exported yourself.
3. Reload the home page. Check your XP, language and theme. Open another page to confirm the settings survive navigation.

The file is a snapshot. Reading another story at the old address won’t update the new one. Keep the backup private, especially if you’ve added personal goals to Growth.
