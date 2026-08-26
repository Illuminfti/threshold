# Threshold

A live desk where a person and their agent share one page. The agent proposes actions as structured [WebMCP](https://webmachinelearning.github.io/webmcp/) tools. Irreversible work — pay, send, grant, delete — waits at the gate until a human approves, amends, or denies. Execute is a second, visible step. The UI updates the instant a tool runs.

**Author:** [Illuminfti](https://github.com/Illuminfti)  
**License:** MIT  
**Challenge:** [OpenAI WebMCP Challenge](https://webmcp.devpost.com/) (deadline 3 Sep 2026, 1:00pm PDT)

This is not a grocery store, travel booker, restaurant, puzzle, or studio. The product is the gate.

## Why WebMCP

Agents that scrape buttons guess. WebMCP lets the page declare exactly what can happen, with JSON schemas and client-side `execute` functions. Threshold uses that contract for a household / ops desk:

- The agent can **see** the same queue the human sees (`get_desk_state`, `list_pending`, `inspect_action`).
- The agent can **propose** without acting (`propose_action`).
- The human keeps the rail (`approve_action`, `deny_action`, `amend_action`, plus a declarative review form).
- Only after approval can anyone **execute** — and irreversible kinds still open a confirmation dialog.

People and agents share one React store. There is no hidden backend copy of the truth.

## What you can do together

Sample Harbor desk loads with four proposals. No account.

| Id | Kind | What it is |
| --- | --- | --- |
| `act_van` | book | Cargo van at Harbor Lot, Saturday 6 Sep |
| `act_email` | send | Elevator notice to the building desk |
| `act_deposit` | pay | $180 demo hold at Riverside Storage (no live rail) |
| `act_calendar` | grant | Read-only Shared Ops calendar access for 7 days |

A judge watching ChatGPT’s in-app browser sees the same slips move, the ledger append, and a receipt appear after execute.

Money on this desk is **sample ledger data**. Nothing is charged. There are no paid APIs and no credentials.

## How WebMCP is implemented

Feature detect, then register on the imperative API:

```ts
const context = document.modelContext ?? navigator.modelContext;
await context.registerTool({ name, description, inputSchema, execute }, { signal });
```

Primary surface is the [Chrome imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api) / [draft spec](https://webmachinelearning.github.io/webmcp/). Tools are registered from `src/webmcp/register.ts` and execute the same functions the human buttons call (`src/store.ts` → `src/lib/desk.ts`).

Also on the page: one **declarative** HTML form (`review_proposal`) annotated with `toolname`, `tooldescription`, `toolparamdescription`. It approves, denies, or amends — it does not execute.

| Tool | Role |
| --- | --- |
| `get_desk_state` | Snapshot: waiting, ready, policy, recent ledger |
| `list_pending` | Open + approved-not-executed slips |
| `inspect_action` | One slip and the next legal step |
| `propose_action` | Queue a new slip. Never executes. |
| `amend_action` | Edit an open slip. Still waiting. |
| `approve_action` | Mark approved. Policy may block agents. |
| `deny_action` | Refuse. Nothing executes. |
| `execute_action` | Run only if approved. Confirm if irreversible. |
| `set_policy` | Agent approval, confirm dialog, quiet hours |
| `get_receipts` | Everything that already crossed |

`execute_action` on pay / send / grant / delete calls `window.confirm` so the human in the loop must accept. Quiet hours block execute. Reset restores the sample desk (localStorage).

## How to run

Needs Node 20+.

```bash
npm install
npm test
npm run dev
```

Open the printed local URL (Vite defaults to `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

### Deploy (free, no credentials in this repo)

This is a static Vite app (`npm run build` → `dist`). Relative `base` so it works at a domain root or a subpath.

**Vercel**

```bash
npx vercel
```

Or import `https://github.com/Illuminfti/threshold` in the Vercel dashboard. Preset: Vite. Output: `dist`. `vercel.json` sends `Permissions-Policy: tools=(self)`.

**GitHub Pages**

`.github/workflows/pages.yml` builds and deploys `dist` on push to `main`. In the repo: Settings → Pages → Source: GitHub Actions. The site will be `https://illuminfti.github.io/threshold/`.

**Live URL:** not claimed from this environment (Vercel MCP/CLI auth was unavailable). One-command local run above is the judge fallback.

## How judges should test

### ChatGPT in-app browser (WebMCP included)

1. Open the live URL, or `npm run preview` after a local build.
2. Confirm the four sample slips and the ledger.
3. Ask the agent, in order:
   - “Read the Harbor desk.”
   - “Inspect the storage deposit.”
   - “Approve the cargo van, then stop.”
   - “Try to execute the deposit before anyone approves it.”
   - “Approve the deposit, then execute it.”
4. Watch the blotter and ledger. The deposit should refuse execute while pending, then ask for confirmation, then write a receipt.

### Chrome 149+

1. Open `chrome://flags/#enable-webmcp-testing` → Enabled → relaunch.
2. Open the app.
3. The masthead should read **WebMCP live**.
4. Optional: [Model Context Tool Inspector](https://developer.chrome.com/docs/ai/webmcp) to call tools by hand.

Without WebMCP, the **tool console** on the page still drives the same store. Useful for a 30-second human-only pass: Approve / Deny / Execute, or “List pending” / “Propose a note”.

## Repo layout

```
src/lib/desk.ts          Gate logic (tested)
src/store.ts             Shared store humans and tools write
src/webmcp/register.ts   document.modelContext || navigator.modelContext
src/components/          Desk UI, ledger, declarative form, console
```

MIT license is in [`LICENSE`](./LICENSE).
