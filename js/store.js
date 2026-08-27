import { computeCheck } from "./money.js";
import { PERSON_PALETTE, SEED_RECEIPT, freshLines } from "./seed.js";

const listeners = new Set();

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function slugName(name) {
  return String(name || "")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeKey(name) {
  return slugName(name).toLowerCase();
}

function createState() {
  return {
    photoSrc: SEED_RECEIPT.photoSrc,
    photoObjectUrl: null,
    seeded: true,
    merchant: SEED_RECEIPT.merchant,
    subtitle: SEED_RECEIPT.subtitle,
    table: SEED_RECEIPT.table,
    server: SEED_RECEIPT.server,
    when: SEED_RECEIPT.when,
    currency: SEED_RECEIPT.currency,
    note: SEED_RECEIPT.note,
    people: [],
    payerId: null,
    lines: freshLines(),
    shared: { tax: null, tip: null, service: null },
    selectedLineId: null,
    draftAsk: "",
    flash: null,
    photoStayed: true,
  };
}

let state = createState();

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(flash) {
  if (flash) state = { ...state, flash };
  const snapshot = state;
  for (const fn of listeners) fn(snapshot);
}

export function snapshot() {
  return {
    ...state,
    check: computeCheck(state),
  };
}

function personByName(name) {
  const key = normalizeKey(name);
  return state.people.find((p) => normalizeKey(p.name) === key) || null;
}

export function setPhoto(src, { objectUrl = null, seeded = false } = {}) {
  if (state.photoObjectUrl && state.photoObjectUrl !== objectUrl) {
    URL.revokeObjectURL(state.photoObjectUrl);
  }
  state = {
    ...createState(),
    photoSrc: src,
    photoObjectUrl: objectUrl,
    seeded,
    merchant: seeded ? SEED_RECEIPT.merchant : "this check",
    subtitle: seeded ? SEED_RECEIPT.subtitle : "dropped on the table",
    table: seeded ? SEED_RECEIPT.table : "",
    server: seeded ? SEED_RECEIPT.server : "",
    when: seeded ? SEED_RECEIPT.when : "just now",
    note: seeded
      ? SEED_RECEIPT.note
      : "The photo stayed. Read the lines from the picture, then correct_line.",
    people: [],
    lines: seeded ? freshLines() : [],
    photoStayed: true,
    flash: "Photo stayed on this page.",
  };
  emit();
}

export function restoreSeededPhoto() {
  setPhoto(SEED_RECEIPT.photoSrc, { seeded: true });
}

export function setPeople(names) {
  const cleaned = [];
  const seen = new Set();
  for (const raw of names || []) {
    const name = slugName(raw);
    if (!name) continue;
    const key = normalizeKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    const existing = personByName(name);
    cleaned.push({
      id: existing?.id || uid("p"),
      name,
      color: existing?.color || PERSON_PALETTE[cleaned.length % PERSON_PALETTE.length],
    });
  }

  const idByOld = new Map(state.people.map((p) => [p.id, p]));
  const keepIds = new Set(cleaned.map((p) => p.id));
  const lines = state.lines.map((line) => ({
    ...line,
    assignees: (line.assignees || []).filter((a) => keepIds.has(a.personId)),
  }));
  const payerStill = cleaned.find((p) => p.id === state.payerId) || null;

  // Preserve colors for remapped names
  for (const person of cleaned) {
    const prior = [...idByOld.values()].find((p) => normalizeKey(p.name) === normalizeKey(person.name));
    if (prior) person.color = prior.color;
  }

  state = {
    ...state,
    people: cleaned,
    lines,
    payerId: payerStill?.id || null,
    flash: cleaned.length ? `Table: ${cleaned.map((p) => p.name).join(", ")}` : "Table is empty.",
  };
  emit();
  return cleaned;
}

export function addPerson(name) {
  return setPeople([...state.people.map((p) => p.name), name]);
}

export function setPayer(name) {
  const person = personByName(name);
  if (!person) {
    const err = new Error(`No one named ${name} is seated.`);
    err.code = "unknown_person";
    throw err;
  }
  state = {
    ...state,
    payerId: person.id,
    flash: `${person.name} already paid the restaurant.`,
  };
  emit();
  return person;
}

export function selectLine(lineId) {
  state = { ...state, selectedLineId: lineId };
  emit();
}

function requireLine(lineId) {
  const line = state.lines.find((l) => l.id === lineId);
  if (!line) {
    const err = new Error(`No line ${lineId} on this check.`);
    err.code = "unknown_line";
    throw err;
  }
  return line;
}

function resolvePeople(names) {
  const resolved = [];
  for (const name of names || []) {
    const person = personByName(name);
    if (!person) {
      const err = new Error(`No one named ${name} is seated. Call set_people first.`);
      err.code = "unknown_person";
      throw err;
    }
    resolved.push(person);
  }
  return resolved;
}

export function assignLine(lineId, names, shares) {
  const line = requireLine(lineId);
  const people = resolvePeople(names);
  if (!people.length) {
    const err = new Error("assign_line needs at least one person.");
    err.code = "empty_assign";
    throw err;
  }
  const weight = shares && shares.length === people.length ? shares : people.map(() => 1);
  const assignees = people.map((p, i) => ({
    personId: p.id,
    shares: Number(weight[i]) > 0 ? Number(weight[i]) : 1,
  }));
  state = {
    ...state,
    lines: state.lines.map((l) => (l.id === line.id ? { ...l, assignees } : l)),
    flash: `${line.name} → ${people.map((p) => p.name).join(" + ")}`,
  };
  emit();
  return { line, people: people.map((p) => p.name) };
}

export function assignShared(kinds, method) {
  const allowed = ["equal", "by_subtotal"];
  if (!allowed.includes(method)) {
    const err = new Error("assign_shared method must be equal or by_subtotal.");
    err.code = "bad_method";
    throw err;
  }
  const all = ["tax", "tip", "service"];
  const target = !kinds || kinds === "all" || (Array.isArray(kinds) && kinds.includes("all"))
    ? all
    : (Array.isArray(kinds) ? kinds : [kinds]).filter((k) => all.includes(k));
  if (!target.length) {
    const err = new Error("assign_shared needs tax, tip, service, or all.");
    err.code = "bad_kind";
    throw err;
  }
  const shared = { ...state.shared };
  for (const kind of target) shared[kind] = method;
  const lines = state.lines.map((line) =>
    target.includes(line.kind) ? { ...line, assignees: [] } : line,
  );
  state = {
    ...state,
    shared,
    lines,
    flash: `${target.join(", ")} split ${method.replace("_", " ")}`,
  };
  emit();
  return { kinds: target, method };
}

export function applyCorrectLine({ lineId, name, priceCents, y0, y1 }) {
  const existing = lineId ? state.lines.find((l) => l.id === lineId) : null;

  if (existing) {
    const next = {
      ...existing,
      name: name != null && String(name).trim() ? String(name).trim() : existing.name,
      priceCents: Number.isFinite(priceCents) ? priceCents : existing.priceCents,
      y0: Number.isFinite(y0) ? y0 : existing.y0,
      y1: Number.isFinite(y1) ? y1 : existing.y1,
    };
    state = {
      ...state,
      lines: state.lines.map((l) => (l.id === existing.id ? next : l)),
      flash: `Corrected ${next.name} ${next.priceCents / 100}`,
    };
    emit();
    return next;
  }

  if (name == null || !Number.isFinite(priceCents)) {
    const err = new Error("correct_line needs a known line_id, or a new name and price visible on the photo.");
    err.code = "bad_correct";
    throw err;
  }

  const created = {
    id: lineId || uid("l"),
    kind: "item",
    name: String(name).trim(),
    priceCents,
    tags: [],
    assignees: [],
    y0: Number.isFinite(y0) ? y0 : 200,
    y1: Number.isFinite(y1) ? y1 : 226,
  };
  state = {
    ...state,
    lines: [...state.lines.filter((l) => l.kind === "item"), created, ...state.lines.filter((l) => l.kind !== "item")],
    selectedLineId: created.id,
    flash: `Read ${created.name} from the photo.`,
  };
  emit();
  return created;
}

export function excludeLine(lineId, onlyNames) {
  const names = (onlyNames || []).filter(Boolean);
  if (!names.length) {
    const err = new Error("exclude_line needs the people who keep this item.");
    err.code = "empty_exclude";
    throw err;
  }
  return assignLine(lineId, names);
}

export function resetAssignments() {
  state = {
    ...state,
    lines: state.lines.map((line) => ({ ...line, assignees: [] })),
    shared: { tax: null, tip: null, service: null },
    draftAsk: "",
    photoStayed: true,
    flash: "Assignments cleared. The photo stayed.",
  };
  emit();
}

export function setDraftAsk(text) {
  state = { ...state, draftAsk: text, flash: "Ask is on the table. Split does not send it." };
  emit();
  return text;
}

export function toggleAssignee(lineId, personId) {
  const line = requireLine(lineId);
  const has = (line.assignees || []).some((a) => a.personId === personId);
  const assignees = has
    ? line.assignees.filter((a) => a.personId !== personId)
    : [...(line.assignees || []), { personId, shares: 1 }];
  const person = state.people.find((p) => p.id === personId);
  state = {
    ...state,
    lines: state.lines.map((l) => (l.id === line.id ? { ...l, assignees } : l)),
    flash: person ? `${line.name} / ${person.name}` : line.name,
  };
  emit();
}

export function removeLine(lineId) {
  const line = requireLine(lineId);
  if (line.kind !== "item" && state.seeded) {
    const err = new Error("Tax, kitchen, and tip stay with the printed check.");
    err.code = "locked_line";
    throw err;
  }
  state = {
    ...state,
    lines: state.lines.filter((l) => l.id !== lineId),
    selectedLineId: state.selectedLineId === lineId ? null : state.selectedLineId,
    flash: `Removed ${line.name}`,
  };
  emit();
}
