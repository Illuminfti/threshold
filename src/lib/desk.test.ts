import { describe, expect, it } from "vitest";
import {
  approveAction,
  denyAction,
  executeAction,
  inspectAction,
  listPending,
  proposeAction,
  reviewFromForm,
  setPolicy,
} from "./desk";
import { createSeedState } from "./seed";

const clock = {
  now: () => new Date("2026-08-26T20:00:00.000Z"),
  random: () => 0.42,
};

describe("desk gate", () => {
  it("seeds four waiting proposals a judge can play without an account", () => {
    const state = createSeedState();
    const listed = listPending(state);
    expect(listed.ok).toBe(true);
    expect(listed.data?.count).toBe(4);
    const ids = (listed.data?.items as { id: string }[]).map((item) => item.id);
    expect(ids).toEqual(["act_van", "act_email", "act_deposit", "act_calendar"]);
  });

  it("blocks execute until approval", () => {
    const state = createSeedState();
    const blocked = executeAction(state, { action_id: "act_deposit" }, { actor: "agent", ...clock });
    expect(blocked.ok).toBe(false);
    expect(blocked.error).toBe("not_approved");
    expect(state.proposals.find((item) => item.id === "act_deposit")?.status).toBe("pending");
  });

  it("requires a human confirm on irreversible execute", () => {
    const state = createSeedState();
    approveAction(state, { action_id: "act_deposit" }, { actor: "human", ...clock });
    const refused = executeAction(
      state,
      { action_id: "act_deposit" },
      { actor: "agent", ...clock, confirm: () => false },
    );
    expect(refused.error).toBe("confirmation_rejected");
    const done = executeAction(
      state,
      { action_id: "act_deposit" },
      { actor: "agent", ...clock, confirm: () => true },
    );
    expect(done.ok).toBe(true);
    expect(state.receipts[0]?.actionId).toBe("act_deposit");
    expect(state.activity[0]?.verb).toBe("executed");
  });

  it("lets a human deny and keeps the object on the desk", () => {
    const state = createSeedState();
    const denied = denyAction(
      state,
      { action_id: "act_email", reason: "Wait for the building notice." },
      { actor: "human", ...clock },
    );
    expect(denied.ok).toBe(true);
    expect(state.proposals.find((item) => item.id === "act_email")?.status).toBe("denied");
  });

  it("honors policy that blocks agent approval", () => {
    const state = createSeedState();
    setPolicy(state, { agent_may_approve: false }, { actor: "human", ...clock });
    const blocked = approveAction(state, { action_id: "act_van" }, { actor: "agent", ...clock });
    expect(blocked.error).toBe("policy_blocked");
    const human = approveAction(state, { action_id: "act_van" }, { actor: "human", ...clock });
    expect(human.ok).toBe(true);
  });

  it("proposes into the same queue the human sees", () => {
    const state = createSeedState();
    const proposed = proposeAction(
      state,
      {
        kind: "note",
        title: "Post stair notice",
        summary: "Tape a printed note on the stair door about the Saturday move.",
      },
      { actor: "agent", ...clock },
    );
    expect(proposed.ok).toBe(true);
    expect(listPending(state).data?.count).toBe(5);
    const id = (proposed.data?.action as { id: string }).id;
    expect(inspectAction(state, id).ok).toBe(true);
  });

  it("reviews from the declarative form path", () => {
    const state = createSeedState();
    const reviewed = reviewFromForm(
      state,
      {
        action_id: "act_van",
        decision: "approve",
        note: "Stall B is fine.",
        summary: "Reserve Harbor Lot stall B Saturday 09:00–14:00.",
      },
      { actor: "human", ...clock },
    );
    expect(reviewed.ok).toBe(true);
    expect(state.proposals.find((item) => item.id === "act_van")?.status).toBe("approved");
  });
});
