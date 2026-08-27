# Split

Same restaurant check. One page. An agent reads the lines, assigns people, and does the tax / kitchen / tip math. A person sends the ask.

The photo never leaves the page. If it does, this is just another tab app.

This is a [WebMCP](https://webmachinelearning.github.io/webmcp/) page for the open web: tools are registered on `document.modelContext` (and feature-detected on `navigator.modelContext` for Chrome 149). There is no backend, no account, and no send tool.

MIT licensed. Public OSS. Demo people and the North & Vine check are fictional.

## What you see

- A dinner check already on the table (seeded, so the demo works with no upload).
- Lines painted on the photo. Balances update on that same image.
- People chips, a payer mark, per-person totals, and the drafted ask.
- **Send** is disabled. Copy the ask yourself.

Drop your own bill if you want. It stays as a local object URL. Split never posts it.

## What the agent may do

| Tool | Kind | Job |
| --- | --- | --- |
| `inspect_receipt` | read | Lines, prices, tax, tip, service, currency, unassigned |
| `get_balances` | read | What each person owes. Totals must foot the bill |
| `set_people` | write | Names at the table |
| `set_payer` | write | Who already paid the restaurant — not who will be charged |
| `assign_line` | write | One item → one or more people (optional shares) |
| `assign_shared` | write | Tax / tip / kitchen: `equal` or `by_subtotal` |
| `correct_line` | write | Fix a misread name or price visible on the photo |
| `exclude_line` | write | That dessert is only Alex |
| `reset_assignments` | write | Start over. The photo stays |
| `draft_ask` | write | Write the per-person summary onto the page. Does not send |

Tools re-register as the table changes, and unregister via `AbortSignal` (and `unregisterTool` when the browser has it).

## What never ships

No pay. No send. No Venmo, Cash App, PayPal, or iMessage. No Splitwise write. No card charge. No settled mark. No send tool. Ever.

## 90-second script

The seeded check is already on the table. Do not upload a photo.

1. `inspect_receipt`
2. `set_people` → Alex, Jordan, Sam, Riley
3. `set_payer` → Alex (Alex already paid the restaurant)
4. Assign food. The three apps are shared. Mains: chicken Alex, cacio Jordan, trout Sam, risotto Riley.
5. Drinks: old fashioned Alex, negroni Jordan, pinot Sam. Riley did not drink — sparkling water only.
6. `exclude_line` on tiramisu → only Alex
7. `assign_shared` tax, kitchen, and tip `by_subtotal`
8. `get_balances` — person totals plus any leftover must equal **$255.45**
9. `draft_ask` — the summary lands on the napkin. Do not send anything.

Or click **Play the 90s** on the page. That runs the same functions the tools call.

## Test in ChatGPT (in-app browser)

Site tools are ChatGPT’s WebMCP implementation. Use a desktop build that has them (GPT-5.6 Sol or Terra; Luna currently has WebMCP off).

1. Host this folder on HTTPS (GitHub Pages, any static host, or a ChatGPT Site).
2. Open the live URL in the ChatGPT desktop in-app browser.
3. Confirm **Site tools** in the address bar lists the ten tools above.
4. Paste the 90-second script. Watch lines paint on the check and the ask appear.
5. Confirm the agent cannot send. There is no send tool.

Docs: [Site tools](https://learn.chatgpt.com/docs/webmcp)

## Test in Chrome 149+

1. Open `chrome://flags/#enable-webmcp-testing` and enable it. Relaunch Chrome.
2. Serve the folder: `npm start` → [http://localhost:4173](http://localhost:4173)
3. Optional: install Chrome’s Model Context Tool Inspector and confirm ten registered tools.
4. Call `inspect_receipt`, then play the script from chat or from `window.Split.tools`.
5. Without the flag the table still works for humans. The pill will say WebMCP is off.

## Run locally

```bash
npm test
npm start
```

Static files only: `index.html`, `css/`, `js/`, `assets/`. No build step.

## License

[MIT](./LICENSE) — keep that file visible at the repository root.
