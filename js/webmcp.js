import { snapshot } from "./store.js";
import { toolFns } from "./tools.js";

export const TOOL_NAMES = [
  "inspect_receipt",
  "get_balances",
  "set_people",
  "set_payer",
  "assign_line",
  "assign_shared",
  "correct_line",
  "exclude_line",
  "reset_assignments",
  "draft_ask",
];

let abort = null;
let syncTimer = null;
let lastStatus = { available: false, registered: 0, via: null, error: null };
const statusListeners = new Set();

export function getModelContext() {
  const docCtx = typeof document !== "undefined" ? document.modelContext : null;
  const navCtx = typeof navigator !== "undefined" ? navigator.modelContext : null;
  return docCtx || navCtx || null;
}

export function webmcpStatus() {
  return { ...lastStatus };
}

export function onWebmcpStatus(fn) {
  statusListeners.add(fn);
  fn(webmcpStatus());
  return () => statusListeners.delete(fn);
}

function setStatus(next) {
  lastStatus = { ...lastStatus, ...next };
  for (const fn of statusListeners) fn(webmcpStatus());
}

function lineCatalog() {
  const snap = snapshot();
  const items = snap.lines
    .filter((l) => l.kind === "item")
    .map((l) => `${l.id} ${l.name}`)
    .join("; ");
  const people = snap.people.map((p) => p.name).join(", ") || "(none seated)";
  const unassigned = snap.check.unassigned.map((u) => u.id).join(", ") || "(none)";
  return { items, people, unassigned, payer: snap.people.find((p) => p.id === snap.payerId)?.name || "(none)" };
}

function describeTools() {
  const { items, people, unassigned, payer } = lineCatalog();
  return [
    {
      name: "inspect_receipt",
      title: "Inspect receipt",
      description:
        "Read lines, prices, tax, tip, service, currency, and unassigned items from the check on this page. The photo never leaves the page — do not ask to upload it. Current items: " +
        (items || "(no item lines yet)") +
        `. Unassigned: ${unassigned}.`,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
      execute: async () => toolFns.inspect_receipt(),
    },
    {
      name: "get_balances",
      title: "Get balances",
      description:
        "What each seated person owes on this check. Person totals plus unassigned lines must equal the printed bill. Payer is who already paid the restaurant. Seated: " +
        people +
        `. Payer: ${payer}.`,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { readOnlyHint: true },
      execute: async () => toolFns.get_balances(),
    },
    {
      name: "set_people",
      title: "Set people",
      description: "Seat the table. Replaces the current guest list. Example: Alex, Jordan, Sam, Riley.",
      inputSchema: {
        type: "object",
        properties: {
          names: {
            type: "array",
            items: { type: "string" },
            description: "Given names of people who ate or drank.",
          },
        },
        required: ["names"],
        additionalProperties: false,
      },
      execute: async (input) => toolFns.set_people(input),
    },
    {
      name: "set_payer",
      title: "Set payer",
      description:
        "Mark who already paid the restaurant — not who will be charged later, and not a payment tool. Seated: " +
        people +
        ".",
      inputSchema: {
        type: "object",
        properties: {
          name: { type: "string", description: "Name of the person who paid the house." },
        },
        required: ["name"],
        additionalProperties: false,
      },
      execute: async (input) => toolFns.set_payer(input),
    },
    {
      name: "assign_line",
      title: "Assign line",
      description:
        "Assign one item to one or more people, optionally with shares. Line ids: " +
        (items || "(none)") +
        `. Seated: ${people}.`,
      inputSchema: {
        type: "object",
        properties: {
          line_id: { type: "string", description: "Line id from inspect_receipt, e.g. l4." },
          people: { type: "array", items: { type: "string" }, description: "Names who share this line." },
          shares: {
            type: "array",
            items: { type: "number" },
            description: "Optional positive shares, same length as people. Defaults to equal.",
          },
        },
        required: ["line_id", "people"],
        additionalProperties: false,
      },
      execute: async (input) => toolFns.assign_line(input),
    },
    {
      name: "assign_shared",
      title: "Assign tax tip service",
      description:
        "Split tax, tip, and/or kitchen (service) equally or by food-and-drink subtotal. Does not send money.",
      inputSchema: {
        type: "object",
        properties: {
          kind: {
            type: "string",
            enum: ["tax", "tip", "service", "all"],
            description: "Which shared charge to split. Use all for tax+tip+service.",
          },
          kinds: {
            type: "array",
            items: { type: "string", enum: ["tax", "tip", "service", "all"] },
            description: "Optional list instead of kind.",
          },
          method: {
            type: "string",
            enum: ["equal", "by_subtotal"],
            description: "equal splits among everyone seated. by_subtotal weights by assigned items.",
          },
        },
        required: ["method"],
        additionalProperties: false,
      },
      execute: async (input) => toolFns.assign_shared(input),
    },
    {
      name: "correct_line",
      title: "Correct line",
      description:
        "Fix a misread name or price that is visible on the photo, or add a line you can see on an uploaded check. The photo stays on the page.",
      inputSchema: {
        type: "object",
        properties: {
          line_id: { type: "string", description: "Existing line to fix. Omit to add a new visible item." },
          name: { type: "string", description: "Name printed on the check." },
          price: {
            type: ["number", "string"],
            description: "Price as printed, e.g. 12 or 12.00",
          },
          y: { type: "number", description: "Optional vertical position 0–820 on the photo." },
        },
        additionalProperties: false,
      },
      execute: async (input) => toolFns.correct_line(input),
    },
    {
      name: "exclude_line",
      title: "Exclude line",
      description:
        "This item is only for the named people — e.g. the tiramisu is only Alex. Everyone else is off the line.",
      inputSchema: {
        type: "object",
        properties: {
          line_id: { type: "string", description: "Line id from inspect_receipt." },
          only: {
            type: "array",
            items: { type: "string" },
            description: "People who keep this item.",
          },
        },
        required: ["line_id", "only"],
        additionalProperties: false,
      },
      execute: async (input) => toolFns.exclude_line(input),
    },
    {
      name: "reset_assignments",
      title: "Reset assignments",
      description: "Start the split over. People and the photo stay. Nothing is sent or paid.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => toolFns.reset_assignments(),
    },
    {
      name: "draft_ask",
      title: "Draft ask",
      description:
        "Write the per-person summary onto the page. Does not send a message, does not open Venmo or iMessage, does not charge anyone. There is no send tool.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: async () => toolFns.draft_ask(),
    },
  ];
}

async function unregisterAll(ctx) {
  if (abort) {
    abort.abort();
    abort = null;
  }
  if (ctx && typeof ctx.unregisterTool === "function") {
    for (const name of TOOL_NAMES) {
      try {
        await ctx.unregisterTool(name);
      } catch {
        /* already gone */
      }
    }
  }
}

async function registerAll() {
  const ctx = getModelContext();
  const via = typeof document !== "undefined" && document.modelContext
    ? "document.modelContext"
    : typeof navigator !== "undefined" && navigator.modelContext
      ? "navigator.modelContext"
      : null;

  if (!ctx || typeof ctx.registerTool !== "function") {
    setStatus({ available: false, registered: 0, via: null, error: null });
    return;
  }

  try {
    await unregisterAll(ctx);
    abort = new AbortController();
    const signal = abort.signal;
    const tools = describeTools();
    let registered = 0;
    for (const tool of tools) {
      if (signal.aborted) break;
      await ctx.registerTool(tool, { signal });
      registered += 1;
    }
    setStatus({ available: true, registered, via, error: null });
  } catch (err) {
    setStatus({
      available: true,
      registered: lastStatus.registered,
      via,
      error: err?.message || String(err),
    });
  }
}

export function syncTools() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    registerAll();
  }, 40);
}

export function bootWebmcp() {
  syncTools();
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") syncTools();
    });
  }
}
