import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allocateByWeights, computeCheck, dollarsToCents, formatCents } from "../js/money.js";

describe("cents", () => {
  it("parses printed prices", () => {
    assert.equal(dollarsToCents(12), 1200);
    assert.equal(dollarsToCents("12.00"), 1200);
    assert.equal(dollarsToCents("$5.85"), 585);
    assert.equal(formatCents(25545), "$255.45");
  });

  it("allocates every leftover penny", () => {
    const parts = allocateByWeights(100, [1, 1, 1]);
    assert.equal(parts.reduce((a, b) => a + b, 0), 100);
    assert.deepEqual(parts, [34, 33, 33]);
  });

  it("gives zero-weight people nothing", () => {
    assert.deepEqual(allocateByWeights(585, [0, 10, 0]), [0, 585, 0]);
    assert.deepEqual(allocateByWeights(100, [0, 0, 0]), [0, 0, 0]);
  });
});

describe("check", () => {
  it("keeps unassigned lines in the bill identity", () => {
    const check = computeCheck({
      currency: "USD",
      payerId: null,
      people: [{ id: "a", name: "Alex" }],
      shared: { tax: null, tip: null, service: null },
      lines: [
        { id: "l1", kind: "item", name: "bread", priceCents: 700, assignees: [] },
        { id: "tax", kind: "tax", name: "tax", priceCents: 100, assignees: [] },
      ],
    });
    assert.equal(check.bill, 800);
    assert.equal(check.assignedSum, 0);
    assert.equal(check.unassignedSum, 800);
    assert.equal(check.sumsToBill, true);
  });
});
