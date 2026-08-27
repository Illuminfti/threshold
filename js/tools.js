import { computeCheck, dollarsToCents, formatCents } from "./money.js";
import { DEMO_SCRIPT } from "./seed.js";
import {
  applyCorrectLine,
  assignLine,
  assignShared,
  excludeLine,
  getState,
  resetAssignments,
  setDraftAsk,
  setPayer,
  setPeople,
  snapshot,
} from "./store.js";

function fail(message, extra = {}) {
  return { ok: false, error: message, photo_left_the_page: false, ...extra };
}

function personName(id) {
  return getState().people.find((p) => p.id === id)?.name || id;
}

export function inspectReceipt() {
  const snap = snapshot();
  const items = snap.lines
    .filter((l) => l.kind === "item")
    .map((l) => ({
      line_id: l.id,
      name: l.name,
      price: formatCents(l.priceCents, snap.currency),
      price_cents: l.priceCents,
      tags: l.tags || [],
      assigned_to: (l.assignees || []).map((a) => personName(a.personId)),
      shares: (l.assignees || []).map((a) => a.shares),
    }));
  const sharedLine = (kind) => {
    const line = snap.lines.find((l) => l.kind === kind);
    return line
      ? {
          line_id: line.id,
          name: line.name,
          price: formatCents(line.priceCents, snap.currency),
          price_cents: line.priceCents,
          method: snap.shared[kind],
        }
      : null;
  };
  const itemSum = items.reduce((s, l) => s + l.price_cents, 0);
  return {
    ok: true,
    photo_left_the_page: false,
    merchant: snap.merchant,
    when: snap.when,
    table: snap.table,
    currency: snap.currency,
    seeded: snap.seeded,
    note: snap.note,
    people: snap.people.map((p) => p.name),
    payer: snap.people.find((p) => p.id === snap.payerId)?.name || null,
    lines: items,
    tax: sharedLine("tax"),
    tip: sharedLine("tip"),
    service: sharedLine("service"),
    subtotal: formatCents(itemSum, snap.currency),
    total: formatCents(snap.check.bill, snap.currency),
    unassigned: snap.check.unassigned.map((u) => ({
      line_id: u.id,
      name: u.name,
      kind: u.kind,
      price: formatCents(u.cents, snap.currency),
    })),
    read_hint: snap.seeded
      ? "Seeded dinner check is already on the table. Assign food, keep alcohol off Riley, tiramisu is only Alex."
      : "Read names and prices from the photo on this page, then correct_line to add or fix them. Do not upload the photo.",
  };
}

export function getBalances() {
  const snap = snapshot();
  const check = snap.check;
  const payer = snap.people.find((p) => p.id === snap.payerId) || null;
  const people = check.people.map((p) => ({
    name: p.name,
    items: formatCents(p.items, check.currency),
    tax: formatCents(p.tax, check.currency),
    service: formatCents(p.service, check.currency),
    tip: formatCents(p.tip, check.currency),
    total: formatCents(p.total, check.currency),
    total_cents: p.total,
    is_payer: p.isPayer,
    owes_payer: payer && !p.isPayer ? formatCents(p.total, check.currency) : formatCents(0, check.currency),
  }));
  return {
    ok: true,
    photo_left_the_page: false,
    payer: payer?.name || null,
    currency: check.currency,
    bill: formatCents(check.bill, check.currency),
    bill_cents: check.bill,
    people,
    unassigned: check.unassigned.map((u) => ({
      line_id: u.id,
      name: u.name,
      kind: u.kind,
      price: formatCents(u.cents, check.currency),
    })),
    unassigned_cents: check.unassignedSum,
    sum_of_person_totals_cents: check.assignedSum,
    sum_of_person_totals_plus_unassigned_cents: check.assignedSum + check.unassignedSum,
    sums_to_bill: check.sumsToBill,
    note: check.sumsToBill
      ? "Person totals plus any unassigned lines equal the printed bill."
      : "Math drifted. This is a bug — do not invent a total.",
  };
}

function withBalances(extra = {}) {
  return { ...getBalances(), ...extra, ok: extra.ok !== false };
}

function withReceipt(extra = {}) {
  return { ...inspectReceipt(), ...extra, ok: extra.ok !== false };
}

export function toolSetPeople({ names } = {}) {
  const list = Array.isArray(names) ? names : [];
  if (!list.length) return fail("set_people needs an array of names.");
  const people = setPeople(list);
  return withBalances({ seated: people.map((p) => p.name) });
}

export function toolSetPayer({ name } = {}) {
  if (!name) return fail("set_payer needs the name of the person who already paid the restaurant.");
  try {
    const person = setPayer(name);
    return withBalances({
      payer: person.name,
      clarification: "Payer is who already paid the restaurant, not who will be charged later.",
    });
  } catch (err) {
    return fail(err.message);
  }
}

export function toolAssignLine({ line_id, people, shares } = {}) {
  if (!line_id) return fail("assign_line needs line_id from inspect_receipt.");
  if (!Array.isArray(people) || !people.length) return fail("assign_line needs people: string[].");
  try {
    const result = assignLine(line_id, people, shares);
    return withBalances({ line_id, assigned_to: result.people });
  } catch (err) {
    return fail(err.message);
  }
}

export function toolAssignShared({ kind, method, kinds } = {}) {
  const target = kinds || kind || "all";
  if (!method) return fail("assign_shared needs method: equal or by_subtotal.");
  try {
    const result = assignShared(target, method);
    return withBalances(result);
  } catch (err) {
    return fail(err.message);
  }
}

export function toolCorrectLine({ line_id, name, price, y } = {}) {
  const priceCents = price == null || price === "" ? null : dollarsToCents(price);
  if (price != null && price !== "" && priceCents == null) {
    return fail("Could not read that price. Use a number visible on the photo.");
  }
  try {
    const line = applyCorrectLine({
      lineId: line_id,
      name,
      priceCents: priceCents == null ? undefined : priceCents,
      y0: Number.isFinite(y) ? y - 13 : undefined,
      y1: Number.isFinite(y) ? y + 13 : undefined,
    });
    return withReceipt({
      line: {
        line_id: line.id,
        name: line.name,
        price: formatCents(line.priceCents, getState().currency),
      },
    });
  } catch (err) {
    return fail(err.message);
  }
}

export function toolExcludeLine({ line_id, only } = {}) {
  if (!line_id) return fail("exclude_line needs line_id.");
  const keep = Array.isArray(only) ? only : only ? [only] : [];
  try {
    const result = excludeLine(line_id, keep);
    return withBalances({
      line_id,
      only: result.people,
      note: "Everyone else is off this line.",
    });
  } catch (err) {
    return fail(err.message);
  }
}

export function toolResetAssignments() {
  resetAssignments();
  return withReceipt({
    photo_stayed: true,
    photo_left_the_page: false,
  });
}

export function composeAsk() {
  const snap = snapshot();
  const check = computeCheck(snap);
  const payer = snap.people.find((p) => p.id === snap.payerId);
  const currency = snap.currency;
  const lines = [];
  lines.push(`${snap.merchant} — ${snap.when}`);
  if (payer) {
    lines.push(`${payer.name} already paid the restaurant (${formatCents(check.bill, currency)}).`);
  } else {
    lines.push(`The check is ${formatCents(check.bill, currency)}. No payer is marked yet.`);
  }
  lines.push("");
  if (!snap.people.length) {
    lines.push("No one is seated.");
  } else {
    for (const row of check.people) {
      const extras = [];
      const drank = snap.lines.some(
        (l) =>
          (l.tags || []).includes("drink") &&
          (l.assignees || []).some((a) => a.personId === row.id),
      );
      if (!drank && snap.lines.some((l) => (l.tags || []).includes("drink"))) {
        extras.push("no drinks");
      }
      if (row.isPayer) extras.push("covered the house");
      const tag = extras.length ? `  (${extras.join("; ")})` : "";
      if (row.isPayer) {
        lines.push(`${row.name.padEnd(8)} ${formatCents(row.total, currency)}${tag}`);
      } else if (payer) {
        lines.push(
          `${row.name.padEnd(8)} ${formatCents(row.total, currency)}  → send ${payer.name} ${formatCents(row.total, currency)}${tag}`,
        );
      } else {
        lines.push(`${row.name.padEnd(8)} ${formatCents(row.total, currency)}${tag}`);
      }
    }
  }
  if (check.unassigned.length) {
    lines.push("");
    lines.push(
      `Still unassigned: ${check.unassigned.map((u) => `${u.name} ${formatCents(u.cents, currency)}`).join(", ")}`,
    );
  }
  lines.push("");
  lines.push(
    `Items + tax + kitchen + tip = ${formatCents(check.bill, currency)}${check.sumsToBill ? "" : " (does not foot — check the lines)"}`,
  );
  lines.push("Split drafted this. A person sends it.");
  return lines.join("\n");
}

export function toolDraftAsk() {
  const text = composeAsk();
  setDraftAsk(text);
  return withBalances({
    sent: false,
    photo_left_the_page: false,
    ask: text,
    note: "The ask is on the page. There is no send tool. A human copies it.",
  });
}

export async function playDemoScript({ delay = 0 } = {}) {
  toolSetPeople({ names: DEMO_SCRIPT.people });
  if (delay) await sleep(delay);
  toolSetPayer({ name: DEMO_SCRIPT.payer });
  if (delay) await sleep(delay);
  for (const step of DEMO_SCRIPT.assignments) {
    if (step.exclusive) toolExcludeLine({ line_id: step.lineId, only: step.names });
    else toolAssignLine({ line_id: step.lineId, people: step.names });
    if (delay) await sleep(delay);
  }
  toolAssignShared({ kind: "all", method: DEMO_SCRIPT.shared.tax });
  if (delay) await sleep(delay);
  return toolDraftAsk();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const toolFns = {
  inspect_receipt: inspectReceipt,
  get_balances: getBalances,
  set_people: toolSetPeople,
  set_payer: toolSetPayer,
  assign_line: toolAssignLine,
  assign_shared: toolAssignShared,
  correct_line: toolCorrectLine,
  exclude_line: toolExcludeLine,
  reset_assignments: toolResetAssignments,
  draft_ask: toolDraftAsk,
};
