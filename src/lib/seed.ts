import type { Activity, DeskState, Policy, Proposal, Receipt } from "../types";

export const DEFAULT_POLICY: Policy = {
  agentMayApprove: true,
  confirmIrreversible: true,
  quietHours: false,
  note: "Irreversible kinds (pay, send, grant, delete) wait at the gate. Execute still asks the human to confirm.",
};

const T0 = "2026-08-26T14:10:00.000Z";
const T1 = "2026-08-26T15:40:00.000Z";
const T2 = "2026-08-26T17:05:00.000Z";
const T3 = "2026-08-26T18:22:00.000Z";
const T4 = "2026-08-25T16:00:00.000Z";

export const SEED_PROPOSALS: Proposal[] = [
  {
    id: "act_van",
    kind: "book",
    title: "Book a cargo van",
    summary: "Reserve a cargo van at Harbor Lot, stall B, Saturday 6 Sep 09:00–14:00 for a storage run.",
    details: {
      vendor: "Harbor Lot",
      stall: "B",
      date: "2026-09-06",
      window: "09:00–14:00",
      helpers: 2,
    },
    irreversible: false,
    status: "pending",
    proposedBy: "agent",
    proposedAt: T0,
    updatedAt: T0,
  },
  {
    id: "act_email",
    kind: "send",
    title: "Send elevator notice",
    summary: "Email the building desk: freight elevator needed Saturday morning while the passenger car is out.",
    details: {
      to: "desk@harbor-building.example",
      subject: "Freight elevator — Saturday morning",
      body: "Passenger elevator is listed out Saturday. Requesting freight access 08:30–14:30 for a storage run.",
    },
    irreversible: true,
    status: "pending",
    proposedBy: "agent",
    proposedAt: T1,
    updatedAt: T1,
  },
  {
    id: "act_deposit",
    kind: "pay",
    title: "Pay storage deposit",
    summary: "Place a $180 weekend hold with Riverside Storage. Demo ledger only — no live payment rail.",
    details: {
      payee: "Riverside Storage",
      purpose: "Weekend unit hold",
      method: "demo ledger",
    },
    irreversible: true,
    status: "pending",
    proposedBy: "agent",
    proposedAt: T2,
    updatedAt: T2,
    amount: 180,
    currency: "USD",
  },
  {
    id: "act_calendar",
    kind: "grant",
    title: "Grant calendar access",
    summary: "Give the household agent read-only access to the Shared Ops calendar for 7 days.",
    details: {
      calendar: "Shared Ops",
      access: "read-only",
      days: 7,
    },
    irreversible: true,
    status: "pending",
    proposedBy: "agent",
    proposedAt: T3,
    updatedAt: T3,
  },
];

export const SEED_RECEIPTS: Receipt[] = [
  {
    id: "rct_painter",
    actionId: "act_painter",
    kind: "book",
    title: "Hallway painter booked",
    at: T4,
    outcome: "Confirmed for 4 Sep, morning slot. No deposit taken.",
    details: {
      vendor: "North Light Coatings",
      date: "2026-09-04",
      window: "08:00–12:00",
    },
  },
];

export const SEED_ACTIVITY: Activity[] = [
  {
    id: "evt_seed_4",
    at: T3,
    actor: "agent",
    verb: "proposed",
    objectId: "act_calendar",
    text: "Proposed grant: calendar access to Shared Ops.",
  },
  {
    id: "evt_seed_3",
    at: T2,
    actor: "agent",
    verb: "proposed",
    objectId: "act_deposit",
    text: "Proposed pay: $180 Riverside Storage hold.",
  },
  {
    id: "evt_seed_2",
    at: T1,
    actor: "agent",
    verb: "proposed",
    objectId: "act_email",
    text: "Proposed send: elevator notice to the building desk.",
  },
  {
    id: "evt_seed_1",
    at: T0,
    actor: "agent",
    verb: "proposed",
    objectId: "act_van",
    text: "Proposed book: cargo van at Harbor Lot.",
  },
  {
    id: "evt_seed_0",
    at: T4,
    actor: "human",
    verb: "executed",
    objectId: "act_painter",
    text: "Crossed the gate: hallway painter booked.",
  },
];

export function createSeedState(): DeskState {
  return {
    deskName: "Harbor desk",
    version: 1,
    proposals: structuredClone(SEED_PROPOSALS),
    receipts: structuredClone(SEED_RECEIPTS),
    activity: structuredClone(SEED_ACTIVITY),
    policy: { ...DEFAULT_POLICY },
    highlightId: null,
  };
}
