import { useSyncExternalStore } from "react";
import {
  amendAction,
  approveAction,
  denyAction,
  executeAction,
  getDeskState,
  getReceipts,
  inspectAction,
  listPending,
  proposeAction,
  resetDesk,
  reviewFromForm,
  setPolicy,
} from "./lib/desk";
import { createSeedState } from "./lib/seed";
import type { Actor, DeskState, ToolResult } from "./types";

const STORAGE_KEY = "threshold.desk.v1";
const listeners = new Set<() => void>();

function loadState(): DeskState {
  if (typeof localStorage === "undefined") return createSeedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as DeskState;
    if (!parsed?.proposals || !parsed?.policy) return createSeedState();
    return {
      ...createSeedState(),
      ...parsed,
      highlightId: null,
    };
  } catch {
    return createSeedState();
  }
}

let state: DeskState = loadState();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, highlightId: null }));
  } catch {
    // Private mode or quota — the desk still works for this session.
  }
}

function emit() {
  persist();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function actorOptions(actor: Exclude<Actor, "system">) {
  return {
    actor,
    confirm: (message: string) => window.confirm(message),
  };
}

function snapshot(next: DeskState): DeskState {
  return {
    ...next,
    proposals: next.proposals.map((item) => ({ ...item })),
    receipts: [...next.receipts],
    activity: [...next.activity],
    policy: { ...next.policy },
  };
}

function run(mutate: (draft: DeskState) => ToolResult): ToolResult {
  const result = mutate(state);
  state = snapshot(state);
  emit();
  if (state.highlightId) {
    window.setTimeout(() => {
      if (state.highlightId) {
        state = { ...state, highlightId: null };
        emit();
      }
    }, 2200);
  }
  return result;
}

export const desk = {
  getState: getSnapshot,
  subscribe,
  getDeskState: () => getDeskState(state),
  listPending: () => listPending(state),
  inspectAction: (action_id: string) => inspectAction(state, action_id),
  getReceipts: () => getReceipts(state),
  proposeAction: (input: Parameters<typeof proposeAction>[1], actor: Exclude<Actor, "system"> = "agent") =>
    run((draft) => proposeAction(draft, input, actorOptions(actor))),
  amendAction: (input: Parameters<typeof amendAction>[1], actor: Exclude<Actor, "system"> = "agent") =>
    run((draft) => amendAction(draft, input, actorOptions(actor))),
  approveAction: (input: Parameters<typeof approveAction>[1], actor: Exclude<Actor, "system"> = "human") =>
    run((draft) => approveAction(draft, input, actorOptions(actor))),
  denyAction: (input: Parameters<typeof denyAction>[1], actor: Exclude<Actor, "system"> = "human") =>
    run((draft) => denyAction(draft, input, actorOptions(actor))),
  executeAction: (input: Parameters<typeof executeAction>[1], actor: Exclude<Actor, "system"> = "agent") =>
    run((draft) => executeAction(draft, input, actorOptions(actor))),
  setPolicy: (input: Parameters<typeof setPolicy>[1], actor: Exclude<Actor, "system"> = "human") =>
    run((draft) => setPolicy(draft, input, actorOptions(actor))),
  reviewFromForm: (input: Parameters<typeof reviewFromForm>[1], actor: Exclude<Actor, "system"> = "human") =>
    run((draft) => reviewFromForm(draft, input, actorOptions(actor))),
  reset: () => {
    state = createSeedState();
    resetDesk(state);
    emit();
  },
};

export function useDesk(): DeskState {
  return useSyncExternalStore(subscribe, getSnapshot, createSeedState);
}
