import {
  ACTION_KINDS,
  IRREVERSIBLE_KINDS,
  type ActionKind,
  type Actor,
  type DeskState,
  type Policy,
  type Proposal,
  type ToolResult,
} from "../types";
import { makeId, nowIso } from "./ids";
import { createSeedState } from "./seed";

export type DeskClock = {
  now?: () => Date;
  random?: () => number;
  confirm?: (message: string) => boolean;
};

export type ActorOptions = DeskClock & {
  actor: Exclude<Actor, "system">;
};

const OPEN_STATUSES = new Set(["pending", "amended"]);
const EXECUTABLE = new Set(["approved"]);

function ok<T>(message: string, data: T): ToolResult<T> {
  return { ok: true, message, data };
}

function fail(error: string, message: string, data?: Record<string, unknown>): ToolResult {
  return { ok: false, error, message, data };
}

function isKind(value: unknown): value is ActionKind {
  return typeof value === "string" && (ACTION_KINDS as readonly string[]).includes(value);
}

function findProposal(state: DeskState, id: string): Proposal | undefined {
  return state.proposals.find((item) => item.id === id);
}

function stamp(state: DeskState, clock: DeskClock, actor: Actor, verb: string, objectId: string | undefined, text: string) {
  const at = nowIso(clock.now);
  state.activity = [
    {
      id: makeId("evt", clock.random),
      at,
      actor,
      verb,
      objectId,
      text,
    },
    ...state.activity,
  ].slice(0, 80);
  state.highlightId = objectId ?? null;
}

function snapshotProposal(proposal: Proposal) {
  return {
    id: proposal.id,
    kind: proposal.kind,
    title: proposal.title,
    summary: proposal.summary,
    details: proposal.details,
    irreversible: proposal.irreversible,
    status: proposal.status,
    proposedBy: proposal.proposedBy,
    amount: proposal.amount ?? null,
    currency: proposal.currency ?? null,
    amendment: proposal.amendment ?? null,
    denialReason: proposal.denialReason ?? null,
    approvedBy: proposal.approvedBy ?? null,
    receiptId: proposal.receiptId ?? null,
  };
}

export function pendingProposals(state: DeskState): Proposal[] {
  return state.proposals.filter((item) => OPEN_STATUSES.has(item.status) || item.status === "approved");
}

export function waitingProposals(state: DeskState): Proposal[] {
  return state.proposals.filter((item) => OPEN_STATUSES.has(item.status));
}

export function approvedProposals(state: DeskState): Proposal[] {
  return state.proposals.filter((item) => item.status === "approved");
}

export function deniedProposals(state: DeskState): Proposal[] {
  return state.proposals.filter((item) => item.status === "denied");
}

export function getDeskState(state: DeskState): ToolResult {
  const waiting = waitingProposals(state);
  const ready = approvedProposals(state);
  return ok("Harbor desk snapshot.", {
    deskName: state.deskName,
    policy: state.policy,
    counts: {
      waiting: waiting.length,
      ready: ready.length,
      denied: deniedProposals(state).length,
      receipts: state.receipts.length,
      activity: state.activity.length,
    },
    waiting: waiting.map(snapshotProposal),
    ready: ready.map(snapshotProposal),
    latestActivity: state.activity.slice(0, 8),
  });
}

export function listPending(state: DeskState): ToolResult {
  const items = pendingProposals(state).map(snapshotProposal);
  return ok(`${items.length} action(s) still on the desk.`, {
    count: items.length,
    items,
  });
}

export function inspectAction(state: DeskState, actionId: string): ToolResult {
  const proposal = findProposal(state, actionId);
  if (!proposal) {
    return fail("not_found", `No action ${actionId} on this desk.`, {
      knownIds: state.proposals.map((item) => item.id),
    });
  }
  return ok(`Inspected ${proposal.id}.`, {
    action: snapshotProposal(proposal),
    details: proposal.details,
    timestamps: {
      proposedAt: proposal.proposedAt,
      updatedAt: proposal.updatedAt,
      approvedAt: proposal.approvedAt ?? null,
      executedAt: proposal.executedAt ?? null,
    },
    next: nextStep(proposal, state.policy),
  });
}

function nextStep(proposal: Proposal, policy: Policy): string {
  if (proposal.status === "denied") return "Denied. Propose a replacement if needed.";
  if (proposal.status === "executed") return "Already executed. See receipts.";
  if (proposal.status === "approved") {
    return proposal.irreversible && policy.confirmIrreversible
      ? "Approved. Call execute_action — the human must confirm the irreversible step."
      : "Approved. Call execute_action to cross the gate.";
  }
  return "Waiting at the gate. Human should approve, amend, or deny.";
}

export function proposeAction(
  state: DeskState,
  input: {
    kind?: unknown;
    title?: unknown;
    summary?: unknown;
    amount?: unknown;
    currency?: unknown;
    details?: unknown;
  },
  options: ActorOptions,
): ToolResult {
  if (!isKind(input.kind)) {
    return fail("invalid_kind", `kind must be one of: ${ACTION_KINDS.join(", ")}.`);
  }
  if (typeof input.title !== "string" || input.title.trim().length < 3) {
    return fail("invalid_title", "title must be a short human-readable string.");
  }
  if (typeof input.summary !== "string" || input.summary.trim().length < 8) {
    return fail("invalid_summary", "summary must explain what would happen.");
  }

  const at = nowIso(options.now);
  const irreversible = IRREVERSIBLE_KINDS.has(input.kind);
  const details =
    input.details && typeof input.details === "object" && !Array.isArray(input.details)
      ? (input.details as Record<string, string | number | boolean>)
      : {};

  const proposal: Proposal = {
    id: makeId("act", options.random),
    kind: input.kind,
    title: input.title.trim(),
    summary: input.summary.trim(),
    details,
    irreversible,
    status: "pending",
    proposedBy: options.actor,
    proposedAt: at,
    updatedAt: at,
    amount: typeof input.amount === "number" ? input.amount : undefined,
    currency: typeof input.currency === "string" ? input.currency : undefined,
  };

  state.proposals = [proposal, ...state.proposals];
  stamp(
    state,
    options,
    options.actor,
    "proposed",
    proposal.id,
    `Proposed ${proposal.kind}: ${proposal.title}.`,
  );

  return ok("Queued at the gate. Irreversible actions wait for a human.", {
    action: snapshotProposal(proposal),
    quietHours: state.policy.quietHours,
  });
}

export function amendAction(
  state: DeskState,
  input: { action_id?: unknown; title?: unknown; summary?: unknown; note?: unknown; amount?: unknown },
  options: ActorOptions,
): ToolResult {
  if (typeof input.action_id !== "string") {
    return fail("invalid_id", "action_id is required.");
  }
  const proposal = findProposal(state, input.action_id);
  if (!proposal) return fail("not_found", `No action ${input.action_id}.`);
  if (!OPEN_STATUSES.has(proposal.status) && proposal.status !== "approved") {
    return fail("not_open", `${proposal.id} is ${proposal.status} and cannot be amended.`);
  }

  const at = nowIso(options.now);
  if (typeof input.title === "string" && input.title.trim()) proposal.title = input.title.trim();
  if (typeof input.summary === "string" && input.summary.trim()) proposal.summary = input.summary.trim();
  if (typeof input.amount === "number") proposal.amount = input.amount;
  if (typeof input.note === "string" && input.note.trim()) proposal.amendment = input.note.trim();
  proposal.status = "amended";
  proposal.updatedAt = at;
  delete proposal.approvedAt;
  delete proposal.approvedBy;

  stamp(state, options, options.actor, "amended", proposal.id, `Amended ${proposal.id}: ${proposal.title}.`);
  return ok("Amendment recorded. Still waiting at the gate.", {
    action: snapshotProposal(proposal),
  });
}

export function approveAction(
  state: DeskState,
  input: { action_id?: unknown; note?: unknown },
  options: ActorOptions,
): ToolResult {
  if (typeof input.action_id !== "string") {
    return fail("invalid_id", "action_id is required.");
  }
  const proposal = findProposal(state, input.action_id);
  if (!proposal) return fail("not_found", `No action ${input.action_id}.`);
  if (!OPEN_STATUSES.has(proposal.status)) {
    return fail("not_pending", `${proposal.id} is ${proposal.status}, not waiting.`);
  }
  if (options.actor === "agent" && !state.policy.agentMayApprove) {
    return fail("policy_blocked", "Policy blocks agent approval. A human must keep the gate.", {
      action: snapshotProposal(proposal),
    });
  }

  const at = nowIso(options.now);
  proposal.status = "approved";
  proposal.updatedAt = at;
  proposal.approvedAt = at;
  proposal.approvedBy = options.actor;
  if (typeof input.note === "string" && input.note.trim()) {
    proposal.amendment = input.note.trim();
  }

  stamp(state, options, options.actor, "approved", proposal.id, `Approved ${proposal.id}. Ready to execute.`);
  return ok("Approved. Execution is a separate step and still visible on the page.", {
    action: snapshotProposal(proposal),
    next: nextStep(proposal, state.policy),
  });
}

export function denyAction(
  state: DeskState,
  input: { action_id?: unknown; reason?: unknown },
  options: ActorOptions,
): ToolResult {
  if (typeof input.action_id !== "string") {
    return fail("invalid_id", "action_id is required.");
  }
  const proposal = findProposal(state, input.action_id);
  if (!proposal) return fail("not_found", `No action ${input.action_id}.`);
  if (proposal.status === "executed") {
    return fail("already_executed", `${proposal.id} already crossed the gate.`);
  }
  if (proposal.status === "denied") {
    return fail("already_denied", `${proposal.id} is already denied.`);
  }

  const at = nowIso(options.now);
  proposal.status = "denied";
  proposal.updatedAt = at;
  proposal.denialReason =
    typeof input.reason === "string" && input.reason.trim()
      ? input.reason.trim()
      : "Denied at the desk.";

  stamp(state, options, options.actor, "denied", proposal.id, `Denied ${proposal.id}: ${proposal.denialReason}`);
  return ok("Denied. Nothing executed.", {
    action: snapshotProposal(proposal),
  });
}

export function executeAction(
  state: DeskState,
  input: { action_id?: unknown },
  options: ActorOptions,
): ToolResult {
  if (typeof input.action_id !== "string") {
    return fail("invalid_id", "action_id is required.");
  }
  const proposal = findProposal(state, input.action_id);
  if (!proposal) return fail("not_found", `No action ${input.action_id}.`);
  if (proposal.status === "executed") {
    return fail("already_executed", `${proposal.id} already has a receipt.`, {
      receiptId: proposal.receiptId ?? null,
    });
  }
  if (proposal.status === "denied") {
    return fail("denied_by_human", `${proposal.id} was denied. Propose a new action.`);
  }
  if (!EXECUTABLE.has(proposal.status)) {
    return fail("not_approved", `${proposal.id} is ${proposal.status}. Approve it before execute_action.`, {
      action: snapshotProposal(proposal),
    });
  }
  if (state.policy.quietHours) {
    return fail("policy_blocked", "Quiet hours are on. Execution waits until the desk is open.", {
      action: snapshotProposal(proposal),
    });
  }
  if (proposal.irreversible && state.policy.confirmIrreversible) {
    const message = [
      `Execute irreversible ${proposal.kind.toUpperCase()}?`,
      "",
      proposal.title,
      proposal.summary,
      proposal.amount != null ? `Amount: ${proposal.currency ?? "USD"} ${proposal.amount}` : "",
      "",
      "This writes a receipt on the shared desk and cannot be undone here.",
    ]
      .filter(Boolean)
      .join("\n");
    const allowed = options.confirm?.(message);
    if (allowed !== true) {
      return fail("confirmation_rejected", "Human closed the confirmation. Nothing executed.", {
        action: snapshotProposal(proposal),
      });
    }
  }

  const at = nowIso(options.now);
  const receiptId = makeId("rct", options.random);
  proposal.status = "executed";
  proposal.updatedAt = at;
  proposal.executedAt = at;
  proposal.executedBy = options.actor;
  proposal.receiptId = receiptId;

  const receipt = {
    id: receiptId,
    actionId: proposal.id,
    kind: proposal.kind,
    title: proposal.title,
    at,
    outcome: simulatedOutcome(proposal),
    details: { ...proposal.details },
  };
  state.receipts = [receipt, ...state.receipts];
  stamp(state, options, options.actor, "executed", proposal.id, `Crossed the gate: ${proposal.title}.`);

  return ok("Executed on the shared desk. Receipt written.", {
    action: snapshotProposal(proposal),
    receipt,
  });
}

function simulatedOutcome(proposal: Proposal): string {
  switch (proposal.kind) {
    case "pay":
      return `Demo ledger posted ${proposal.currency ?? "USD"} ${proposal.amount ?? 0} to ${String(proposal.details.payee ?? "payee")}. No live rail.`;
    case "send":
      return `Queued the notice to ${String(proposal.details.to ?? "recipient")}.`;
    case "grant":
      return `Read access noted on ${String(proposal.details.calendar ?? "calendar")} for ${String(proposal.details.days ?? 7)} days.`;
    case "book":
      return `Hold placed with ${String(proposal.details.vendor ?? "vendor")}.`;
    case "delete":
      return "Marked for deletion on the demo desk.";
    default:
      return "Recorded on the desk.";
  }
}

export function setPolicy(
  state: DeskState,
  input: {
    agent_may_approve?: unknown;
    confirm_irreversible?: unknown;
    quiet_hours?: unknown;
    note?: unknown;
  },
  options: ActorOptions,
): ToolResult {
  const next: Policy = { ...state.policy };
  if (typeof input.agent_may_approve === "boolean") next.agentMayApprove = input.agent_may_approve;
  if (typeof input.confirm_irreversible === "boolean") next.confirmIrreversible = input.confirm_irreversible;
  if (typeof input.quiet_hours === "boolean") next.quietHours = input.quiet_hours;
  if (typeof input.note === "string") next.note = input.note;
  state.policy = next;
  stamp(state, options, options.actor, "policy", undefined, "Desk policy updated.");
  return ok("Policy is live on the shared desk.", { policy: next });
}

export function getReceipts(state: DeskState): ToolResult {
  return ok(`${state.receipts.length} receipt(s).`, {
    count: state.receipts.length,
    receipts: state.receipts,
  });
}

export function resetDesk(state: DeskState): DeskState {
  const fresh = createSeedState();
  state.deskName = fresh.deskName;
  state.version = fresh.version;
  state.proposals = fresh.proposals;
  state.receipts = fresh.receipts;
  state.activity = fresh.activity;
  state.policy = fresh.policy;
  state.highlightId = null;
  return state;
}

export function reviewFromForm(
  state: DeskState,
  input: {
    action_id?: unknown;
    decision?: unknown;
    note?: unknown;
    summary?: unknown;
  },
  options: ActorOptions,
): ToolResult {
  const decision = input.decision;
  if (decision === "amend") {
    return amendAction(state, { action_id: input.action_id, summary: input.summary, note: input.note }, options);
  }
  if (decision === "approve") {
    if (typeof input.summary === "string" && input.summary.trim()) {
      const amended = amendAction(
        state,
        { action_id: input.action_id, summary: input.summary, note: input.note },
        options,
      );
      if (!amended.ok) return amended;
    }
    return approveAction(state, { action_id: input.action_id, note: input.note }, options);
  }
  if (decision === "deny") {
    return denyAction(state, { action_id: input.action_id, reason: input.note }, options);
  }
  return fail("invalid_decision", "decision must be approve, deny, or amend.");
}
