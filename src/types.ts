export const ACTION_KINDS = ["book", "send", "pay", "grant", "delete", "note"] as const;
export type ActionKind = (typeof ACTION_KINDS)[number];

export const ACTION_STATUSES = [
  "pending",
  "amended",
  "approved",
  "denied",
  "executed",
  "failed",
] as const;
export type ActionStatus = (typeof ACTION_STATUSES)[number];

export type Actor = "human" | "agent" | "system";

export type Proposal = {
  id: string;
  kind: ActionKind;
  title: string;
  summary: string;
  details: Record<string, string | number | boolean>;
  irreversible: boolean;
  status: ActionStatus;
  proposedBy: Exclude<Actor, "system">;
  proposedAt: string;
  updatedAt: string;
  amount?: number;
  currency?: string;
  amendment?: string;
  denialReason?: string;
  approvedAt?: string;
  approvedBy?: Exclude<Actor, "system">;
  executedAt?: string;
  executedBy?: Exclude<Actor, "system">;
  receiptId?: string;
};

export type Receipt = {
  id: string;
  actionId: string;
  kind: ActionKind;
  title: string;
  at: string;
  outcome: string;
  details: Record<string, string | number | boolean>;
};

export type Activity = {
  id: string;
  at: string;
  actor: Actor;
  verb: string;
  objectId?: string;
  text: string;
};

export type Policy = {
  agentMayApprove: boolean;
  confirmIrreversible: boolean;
  quietHours: boolean;
  note: string;
};

export type DeskState = {
  deskName: string;
  version: number;
  proposals: Proposal[];
  receipts: Receipt[];
  activity: Activity[];
  policy: Policy;
  highlightId: string | null;
};

export type ToolResult<T = Record<string, unknown>> = {
  ok: boolean;
  error?: string;
  message: string;
  data?: T;
};

export const IRREVERSIBLE_KINDS = new Set<ActionKind>(["pay", "send", "grant", "delete"]);
