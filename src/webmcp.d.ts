import type { ModelContext } from "./webmcp/types";

declare global {
  interface Document {
    modelContext?: ModelContext;
  }

  interface Navigator {
    modelContext?: ModelContext;
  }

  interface SubmitEvent {
    agentInvoked?: boolean;
  }
}

export {};
