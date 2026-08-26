import { useState } from "react";
import { desk } from "../store";
import { THRESHOLD_TOOLS } from "../webmcp/tools";
import type { ToolResult } from "../types";

const PRESETS: { label: string; run: () => ToolResult }[] = [
  { label: "List pending", run: () => desk.listPending() },
  { label: "Inspect deposit", run: () => desk.inspectAction("act_deposit") },
  {
    label: "Propose a note",
    run: () =>
      desk.proposeAction(
        {
          kind: "note",
          title: "Post stair notice",
          summary: "Tape a printed note on the stair door about the Saturday move.",
        },
        "agent",
      ),
  },
  { label: "Approve the van", run: () => desk.approveAction({ action_id: "act_van" }, "agent") },
  { label: "Get receipts", run: () => desk.getReceipts() },
];

export function ToolConsole() {
  const [name, setName] = useState("list_pending");
  const [payload, setPayload] = useState("{}");
  const [output, setOutput] = useState<string>("Call a tool to see the structured result the agent gets.");

  function invoke(run: () => ToolResult) {
    setOutput(JSON.stringify(run(), null, 2));
  }

  function onRun() {
    const tool = THRESHOLD_TOOLS.find((item) => item.name === name);
    if (!tool) return;
    let input: Record<string, unknown> = {};
    try {
      input = JSON.parse(payload) as Record<string, unknown>;
    } catch {
      setOutput("Payload must be JSON.");
      return;
    }
    void Promise.resolve(tool.execute(input)).then((result) => {
      setOutput(JSON.stringify(result, null, 2));
    });
  }

  return (
    <section className="console" aria-label="Tool console">
      <header>
        <p className="kicker">Same functions the agent calls</p>
        <h3>Tool console</h3>
        <p className="lede">
          Playable without ChatGPT. These buttons hit the live desk store — watch the slips and
          ledger move.
        </p>
      </header>
      <div className="preset-row">
        {PRESETS.map((preset) => (
          <button key={preset.label} type="button" className="btn ghost" onClick={() => invoke(preset.run)}>
            {preset.label}
          </button>
        ))}
      </div>
      <div className="console-grid">
        <label>
          Tool
          <select value={name} onChange={(event) => setName(event.target.value)}>
            {THRESHOLD_TOOLS.map((tool) => (
              <option key={tool.name} value={tool.name}>
                {tool.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          JSON input
          <textarea rows={4} value={payload} onChange={(event) => setPayload(event.target.value)} />
        </label>
      </div>
      <button type="button" className="btn brass" onClick={onRun}>
        Run tool
      </button>
      <pre className="console-out">{output}</pre>
    </section>
  );
}
