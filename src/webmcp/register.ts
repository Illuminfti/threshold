import { detectWebMcp, getModelContext, type WebMcpStatus } from "./detect";
import { THRESHOLD_TOOLS } from "./tools";

export type Registration = {
  status: WebMcpStatus;
  surface: "document" | "navigator" | null;
  tools: string[];
  error?: string;
};

export async function registerThresholdTools(signal: AbortSignal): Promise<Registration> {
  const detected = detectWebMcp();
  const context = getModelContext();
  if (!context) {
    return { status: "missing", surface: null, tools: [] };
  }

  try {
    for (const tool of THRESHOLD_TOOLS) {
      await context.registerTool(tool, { signal });
    }
    return {
      status: "live",
      surface: detected.surface,
      tools: THRESHOLD_TOOLS.map((tool) => tool.name),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "registerTool failed";
    return { status: "failed", surface: detected.surface, tools: [], error: message };
  }
}
