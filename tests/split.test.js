import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { restoreSeededPhoto } from "../js/store.js";
import {
  getBalances,
  inspectReceipt,
  playDemoScript,
  toolAssignLine,
  toolAssignShared,
  toolCorrectLine,
  toolDraftAsk,
  toolExcludeLine,
  toolFns,
  toolResetAssignments,
  toolSetPayer,
  toolSetPeople,
} from "../js/tools.js";

beforeEach(() => {
  restoreSeededPhoto();
});

describe("90s dinner", () => {
  it("plays the seeded script without a photo upload", async () => {
    const drafted = await playDemoScript();
    assert.equal(drafted.ok, true);
    assert.equal(drafted.sent, false);
    assert.equal(drafted.photo_left_the_page, false);
    assert.equal(drafted.sums_to_bill, true);
    assert.equal(drafted.bill_cents, 25545);
    assert.equal(drafted.payer, "Alex");

    const byName = Object.fromEntries(drafted.people.map((p) => [p.name, p]));
    assert.equal(byName.Alex.total_cents, 7959);
    assert.equal(byName.Jordan.total_cents, 5862);
    assert.equal(byName.Sam.total_cents, 6779);
    assert.equal(byName.Riley.total_cents, 4945);
    assert.match(drafted.ask, /Riley.*no drinks/s);
    assert.match(drafted.ask, /A person sends it/);
    assert.doesNotMatch(drafted.ask, /Venmo|PayPal|Cash App|iMessage/i);
  });

  it("keeps alcohol off Riley and dessert on Alex", async () => {
    await playDemoScript();
    const receipt = inspectReceipt();
    const drinks = receipt.lines.filter((l) => l.tags.includes("drink"));
    for (const drink of drinks) {
      assert.ok(!drink.assigned_to.includes("Riley"), drink.name);
    }
    const dessert = receipt.lines.find((l) => l.name === "tiramisu");
    assert.deepEqual(dessert.assigned_to, ["Alex"]);
  });
});

describe("tools", () => {
  it("exposes exactly the ten named tools and no send", () => {
    const names = Object.keys(toolFns).sort();
    assert.deepEqual(names, [
      "assign_line",
      "assign_shared",
      "correct_line",
      "draft_ask",
      "exclude_line",
      "get_balances",
      "inspect_receipt",
      "reset_assignments",
      "set_payer",
      "set_people",
    ]);
    assert.equal(Object.hasOwn(toolFns, "send"), false);
    assert.equal(Object.hasOwn(toolFns, "pay"), false);
  });

  it("inspects the seeded check before anyone is seated", () => {
    const receipt = inspectReceipt();
    assert.equal(receipt.ok, true);
    assert.equal(receipt.merchant, "NORTH & VINE");
    assert.equal(receipt.lines.length, 12);
    assert.equal(receipt.tax.price_cents, 1560);
    assert.equal(receipt.unassigned.length > 0, true);
    assert.equal(receipt.photo_left_the_page, false);
  });

  it("lets a human-visible correction fix a misread price", () => {
    const fixed = toolCorrectLine({ line_id: "l12", name: "tiramisu", price: "11.00" });
    assert.equal(fixed.ok, true);
    const dessert = fixed.lines.find((l) => l.line_id === "l12");
    assert.equal(dessert.price_cents, 1100);
  });

  it("exclude_line is exclusive assignment", () => {
    toolSetPeople({ names: ["Alex", "Jordan"] });
    const result = toolExcludeLine({ line_id: "l12", only: ["Alex"] });
    assert.deepEqual(result.only, ["Alex"]);
    const dessert = inspectReceipt().lines.find((l) => l.line_id === "l12");
    assert.deepEqual(dessert.assigned_to, ["Alex"]);
  });

  it("reset keeps the photo and clears the split", () => {
    toolSetPeople({ names: ["Alex"] });
    toolAssignLine({ line_id: "l4", people: ["Alex"] });
    const reset = toolResetAssignments();
    assert.equal(reset.photo_stayed, true);
    assert.equal(reset.lines.find((l) => l.line_id === "l4").assigned_to.length, 0);
    assert.equal(inspectReceipt().seeded, true);
  });

  it("refuses a payer who is not seated", () => {
    const result = toolSetPayer({ name: "Nobody" });
    assert.equal(result.ok, false);
  });

  it("draft_ask does not send", () => {
    toolSetPeople({ names: ["Alex"] });
    const ask = toolDraftAsk();
    assert.equal(ask.sent, false);
    assert.match(ask.note, /no send tool/i);
  });

  it("shared charges by subtotal still foot the bill", () => {
    toolSetPeople({ names: ["Alex", "Jordan"] });
    toolAssignLine({ line_id: "l4", people: ["Alex"] });
    toolAssignLine({ line_id: "l5", people: ["Jordan"] });
    toolAssignShared({ kind: "all", method: "by_subtotal" });
    const balances = getBalances();
    assert.equal(balances.sums_to_bill, true);
    const assignedItems = 2700 + 2300;
    const leftoverItems = 19500 - assignedItems;
    assert.equal(balances.unassigned_cents, leftoverItems);
    assert.equal(balances.sum_of_person_totals_plus_unassigned_cents, balances.bill_cents);
  });
});
