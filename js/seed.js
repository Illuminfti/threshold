/** Fictional dinner. Four friends. One didn't drink. The photo is bundled art, not a real bill. */

export const PERSON_PALETTE = ["#e85d4c", "#2f9b8f", "#7b63c4", "#d4a017", "#4c8ed9", "#c45c86"];

export const SEED_PEOPLE = [
  { name: "Alex", color: PERSON_PALETTE[0] },
  { name: "Jordan", color: PERSON_PALETTE[1] },
  { name: "Sam", color: PERSON_PALETTE[2] },
  { name: "Riley", color: PERSON_PALETTE[3] },
];

export const RECEIPT_VIEW = { width: 420, height: 820 };

const ITEM = 28;

function row(i) {
  const y = 208 + i * ITEM;
  return { y0: y - 13, y1: y + 13 };
}

export const SEED_RECEIPT = {
  id: "seed-north-and-vine",
  merchant: "NORTH & VINE",
  subtitle: "neighborhood kitchen",
  table: "14",
  server: "Pat",
  when: "22 Aug 2026 · 9:14p",
  currency: "USD",
  photoSrc: "./assets/receipt.svg",
  seeded: true,
  note: "Four friends. Riley did not drink. The tiramisu is only Alex.",
  lines: [
    { id: "l1", kind: "item", name: "olives & almonds", priceCents: 900, tags: ["share"], ...row(0) },
    { id: "l2", kind: "item", name: "grilled bread", priceCents: 700, tags: ["share"], ...row(1) },
    { id: "l3", kind: "item", name: "little gem salad", priceCents: 1500, tags: ["share"], ...row(2) },
    { id: "l4", kind: "item", name: "roast half chicken", priceCents: 2700, tags: ["food"], ...row(3) },
    { id: "l5", kind: "item", name: "cacio e pepe", priceCents: 2300, tags: ["food"], ...row(4) },
    { id: "l6", kind: "item", name: "steelhead trout", priceCents: 3100, tags: ["food"], ...row(5) },
    { id: "l7", kind: "item", name: "mushroom risotto", priceCents: 2500, tags: ["food"], ...row(6) },
    { id: "l8", kind: "item", name: "old fashioned", priceCents: 1400, tags: ["drink"], ...row(7) },
    { id: "l9", kind: "item", name: "negroni", priceCents: 1400, tags: ["drink"], ...row(8) },
    { id: "l10", kind: "item", name: "pinot noir glass", priceCents: 1300, tags: ["drink"], ...row(9) },
    { id: "l11", kind: "item", name: "sparkling water", priceCents: 500, tags: ["food"], ...row(10) },
    { id: "l12", kind: "item", name: "tiramisu", priceCents: 1200, tags: ["dessert"], ...row(11) },
    {
      id: "tax",
      kind: "tax",
      name: "tax 8%",
      priceCents: 1560,
      tags: ["shared"],
      y0: 588 - 13,
      y1: 588 + 13,
    },
    {
      id: "service",
      kind: "service",
      name: "kitchen",
      priceCents: 585,
      tags: ["shared"],
      y0: 616 - 13,
      y1: 616 + 13,
    },
    {
      id: "tip",
      kind: "tip",
      name: "tip 20%",
      priceCents: 3900,
      tags: ["shared"],
      y0: 644 - 13,
      y1: 644 + 13,
    },
  ],
};

export const DEMO_SCRIPT = {
  title: "90-second table",
  people: ["Alex", "Jordan", "Sam", "Riley"],
  payer: "Alex",
  assignments: [
    { lineId: "l1", names: ["Alex", "Jordan", "Sam", "Riley"] },
    { lineId: "l2", names: ["Alex", "Jordan", "Sam", "Riley"] },
    { lineId: "l3", names: ["Alex", "Jordan", "Sam", "Riley"] },
    { lineId: "l4", names: ["Alex"] },
    { lineId: "l5", names: ["Jordan"] },
    { lineId: "l6", names: ["Sam"] },
    { lineId: "l7", names: ["Riley"] },
    { lineId: "l8", names: ["Alex"] },
    { lineId: "l9", names: ["Jordan"] },
    { lineId: "l10", names: ["Sam"] },
    { lineId: "l11", names: ["Riley"] },
    { lineId: "l12", names: ["Alex"], exclusive: true },
  ],
  shared: { tax: "by_subtotal", tip: "by_subtotal", service: "by_subtotal" },
};

export function freshLines(source = SEED_RECEIPT.lines) {
  return source.map((line) => ({
    ...line,
    assignees: [],
  }));
}
