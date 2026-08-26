import type { ModelContext } from "./types";

export type WebMcpStatus = "live" | "missing" | "failed";

export function getModelContext(): ModelContext | null {
  if (typeof document !== "undefined" && document.modelContext) {
    return document.modelContext;
  }
  if (typeof navigator !== "undefined" && navigator.modelContext) {
    return navigator.modelContext;
  }
  return null;
}

export function detectWebMcp(): { status: WebMcpStatus; surface: "document" | "navigator" | null } {
  if (typeof document !== "undefined" && document.modelContext) {
    return { status: "live", surface: "document" };
  }
  if (typeof navigator !== "undefined" && navigator.modelContext) {
    return { status: "live", surface: "navigator" };
  }
  return { status: "missing", surface: null };
}
