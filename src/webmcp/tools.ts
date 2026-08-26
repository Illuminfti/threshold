import { desk } from "../store";
import type { ModelContextTool } from "./types";

function asRecord(input: unknown): Record<string, unknown> {
  return input && typeof input === "object" ? (input as Record<string, unknown>) : {};
}

export const THRESHOLD_TOOLS: ModelContextTool[] = [
  {
    name: "get_desk_state",
    title: "Get desk state",
    description:
      "Read the shared Harbor desk: waiting proposals, approved-but-not-executed actions, policy, and recent activity. Use this first.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: false },
    execute: async () => desk.getDeskState(),
  },
  {
    name: "list_pending",
    title: "List pending actions",
    description:
      "List proposals still on the threshold: pending, amended, or approved-and-waiting-to-execute. Does not execute anything.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: false },
    execute: async () => desk.listPending(),
  },
  {
    name: "inspect_action",
    title: "Inspect an action",
    description:
      "Inspect one proposal by id (act_van, act_email, act_deposit, act_calendar, or a newly proposed id). Returns details and the next legal step.",
    inputSchema: {
      type: "object",
      properties: {
        action_id: { type: "string", description: "Proposal id, for example act_deposit." },
      },
      required: ["action_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, untrustedContentHint: false },
    execute: async (input) => desk.inspectAction(String(asRecord(input).action_id ?? "")),
  },
  {
    name: "propose_action",
    title: "Propose an action",
    description:
      "Queue a new action on the shared desk. Irreversible kinds (pay, send, grant, delete) stay pending until a human approves. Never executes.",
    inputSchema: {
      type: "object",
      properties: {
        kind: {
          type: "string",
          enum: ["book", "send", "pay", "grant", "delete", "note"],
          description: "What kind of action this is.",
        },
        title: { type: "string", description: "Short label shown on the slip." },
        summary: { type: "string", description: "What would happen if this later executes." },
        amount: { type: "number", description: "Optional demo amount. No live payment." },
        currency: { type: "string", description: "Optional ISO currency for demo amounts." },
        details: { type: "object", description: "Optional structured fields the human should see." },
      },
      required: ["kind", "title", "summary"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (input) => desk.proposeAction(asRecord(input), "agent"),
  },
  {
    name: "amend_action",
    title: "Amend an action",
    description:
      "Change the title, summary, amount, or note on an open proposal. Status becomes amended and it still waits at the gate.",
    inputSchema: {
      type: "object",
      properties: {
        action_id: { type: "string" },
        title: { type: "string" },
        summary: { type: "string" },
        note: { type: "string", description: "Human-visible amendment note." },
        amount: { type: "number" },
      },
      required: ["action_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (input) => desk.amendAction(asRecord(input), "agent"),
  },
  {
    name: "approve_action",
    title: "Approve an action",
    description:
      "Mark a waiting proposal as approved. Does not execute. Policy may block agent approval. After this, call execute_action.",
    inputSchema: {
      type: "object",
      properties: {
        action_id: { type: "string" },
        note: { type: "string" },
      },
      required: ["action_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (input) => desk.approveAction(asRecord(input), "agent"),
  },
  {
    name: "deny_action",
    title: "Deny an action",
    description: "Deny a proposal. Nothing is executed. The slip stays visible as denied.",
    inputSchema: {
      type: "object",
      properties: {
        action_id: { type: "string" },
        reason: { type: "string" },
      },
      required: ["action_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (input) => desk.denyAction(asRecord(input), "agent"),
  },
  {
    name: "execute_action",
    title: "Execute an approved action",
    description:
      "Execute an approved proposal and write a receipt on the shared page. Irreversible kinds open a confirmation dialog the human must accept. Fails if the action is still pending or was denied.",
    inputSchema: {
      type: "object",
      properties: {
        action_id: { type: "string" },
      },
      required: ["action_id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (input) => desk.executeAction(asRecord(input), "agent"),
  },
  {
    name: "set_policy",
    title: "Set desk policy",
    description:
      "Update the live gate: whether agents may approve, whether irreversible execute needs a confirm dialog, and quiet hours (blocks execute).",
    inputSchema: {
      type: "object",
      properties: {
        agent_may_approve: { type: "boolean" },
        confirm_irreversible: { type: "boolean" },
        quiet_hours: { type: "boolean" },
        note: { type: "string" },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, untrustedContentHint: false },
    execute: async (input) => desk.setPolicy(asRecord(input), "agent"),
  },
  {
    name: "get_receipts",
    title: "Get receipts",
    description: "Return every receipt written when an approved action crossed the gate.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, untrustedContentHint: false },
    execute: async () => desk.getReceipts(),
  },
];

export const TOOL_NAMES = THRESHOLD_TOOLS.map((tool) => tool.name);
