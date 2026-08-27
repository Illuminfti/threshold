/** Integer cents. The page, not the model, does the math. */

export function dollarsToCents(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(value * 100);
  }
  const text = String(value ?? "")
    .trim()
    .replace(/,/g, "")
    .replace(/^[^\d.-]+/, "")
    .replace(/[^\d.-].*$/, "");
  if (text === "" || text === "-" || text === "." || text === "-.") return null;
  const n = Number(text);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

export function formatCents(cents, currency = "USD") {
  const n = Number(cents);
  const safe = Number.isFinite(n) ? Math.trunc(n) : 0;
  const abs = Math.abs(safe);
  const body = (abs / 100).toFixed(2);
  const sign = safe < 0 ? "-" : "";
  if (currency === "USD") return `${sign}$${body}`;
  return `${sign}${body} ${currency}`;
}

/**
 * Largest-remainder allocation so parts always sum to totalCents.
 * Zero-weight people receive 0. If every weight is 0, all parts are 0.
 */
export function allocateByWeights(totalCents, weights) {
  const total = Math.trunc(totalCents);
  const w = weights.map((x) => Math.max(0, Number(x) || 0));
  const sum = w.reduce((a, b) => a + b, 0);
  if (w.length === 0 || total === 0) return w.map(() => 0);
  if (sum <= 0) return w.map(() => 0);

  const raw = w.map((weight) => (total * weight) / sum);
  const floors = raw.map((x) => Math.floor(x));
  let remainder = total - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  const out = floors.slice();
  let k = 0;
  while (remainder > 0 && order.length) {
    out[order[k % order.length].i] += 1;
    remainder -= 1;
    k += 1;
  }
  while (remainder < 0 && order.length) {
    const idx = order[k % order.length].i;
    if (out[idx] > 0) {
      out[idx] -= 1;
      remainder += 1;
    }
    k += 1;
    if (k > order.length * (Math.abs(total) + 2)) break;
  }
  return out;
}

export function splitLine(line, personIds) {
  const assignees = (line.assignees || []).filter((a) => personIds.includes(a.personId));
  if (!assignees.length) {
    return { unassigned: true, amounts: {} };
  }
  const weights = assignees.map((a) => (a.shares > 0 ? a.shares : 1));
  const parts = allocateByWeights(line.priceCents, weights);
  const amounts = {};
  assignees.forEach((a, i) => {
    amounts[a.personId] = (amounts[a.personId] || 0) + parts[i];
  });
  return { unassigned: false, amounts };
}

export function computeCheck(state) {
  const people = state.people || [];
  const personIds = people.map((p) => p.id);
  const perPerson = Object.fromEntries(
    personIds.map((id) => [id, { items: 0, tax: 0, tip: 0, service: 0 }]),
  );
  const itemSubtotals = Object.fromEntries(personIds.map((id) => [id, 0]));
  const unassigned = [];

  for (const line of state.lines.filter((l) => l.kind === "item")) {
    const split = splitLine(line, personIds);
    if (split.unassigned) {
      unassigned.push({
        id: line.id,
        name: line.name,
        kind: line.kind,
        cents: line.priceCents,
      });
      continue;
    }
    for (const [id, cents] of Object.entries(split.amounts)) {
      perPerson[id].items += cents;
      itemSubtotals[id] += cents;
    }
  }

  for (const kind of ["tax", "tip", "service"]) {
    const line = state.lines.find((l) => l.kind === kind);
    if (!line || !line.priceCents) continue;

    const apply = (amounts) => {
      for (const [id, cents] of Object.entries(amounts)) {
        perPerson[id][kind] += cents;
      }
    };

    if (line.assignees?.length) {
      const split = splitLine(line, personIds);
      if (split.unassigned) {
        unassigned.push({
          id: line.id,
          name: line.name,
          kind,
          cents: line.priceCents,
        });
      } else {
        apply(split.amounts);
      }
      continue;
    }

    const method = state.shared?.[kind];
    if (method === "equal") {
      if (!personIds.length) {
        unassigned.push({
          id: line.id,
          name: line.name,
          kind,
          cents: line.priceCents,
        });
        continue;
      }
      const parts = allocateByWeights(
        line.priceCents,
        personIds.map(() => 1),
      );
      const amounts = {};
      personIds.forEach((id, i) => {
        amounts[id] = parts[i];
      });
      apply(amounts);
      continue;
    }

    if (method === "by_subtotal") {
      const weights = personIds.map((id) => itemSubtotals[id]);
      if (!personIds.length || weights.every((w) => w === 0)) {
        unassigned.push({
          id: line.id,
          name: line.name,
          kind,
          cents: line.priceCents,
        });
        continue;
      }
      const parts = allocateByWeights(line.priceCents, weights);
      const amounts = {};
      personIds.forEach((id, i) => {
        amounts[id] = parts[i];
      });
      apply(amounts);
      continue;
    }

    unassigned.push({
      id: line.id,
      name: line.name,
      kind,
      cents: line.priceCents,
    });
  }

  const bill = state.lines.reduce((sum, line) => sum + (line.priceCents || 0), 0);
  const rows = people.map((p) => {
    const row = perPerson[p.id];
    const total = row.items + row.tax + row.tip + row.service;
    return {
      id: p.id,
      name: p.name,
      items: row.items,
      tax: row.tax,
      tip: row.tip,
      service: row.service,
      total,
      isPayer: state.payerId === p.id,
    };
  });

  const assignedSum = rows.reduce((sum, row) => sum + row.total, 0);
  const unassignedSum = unassigned.reduce((sum, row) => sum + row.cents, 0);

  return {
    currency: state.currency || "USD",
    bill,
    people: rows,
    unassigned,
    unassignedSum,
    assignedSum,
    sumsToBill: assignedSum + unassignedSum === bill,
    payerId: state.payerId || null,
  };
}
