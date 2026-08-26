import { useEffect, useMemo, useState } from "react";
import { ActivityFeed } from "./components/ActivityFeed";
import { Mark } from "./components/Mark";
import { ProposalCard } from "./components/ProposalCard";
import { ReviewForm } from "./components/ReviewForm";
import { ToolConsole } from "./components/ToolConsole";
import { formatClock } from "./lib/ids";
import { desk, useDesk } from "./store";
import { registerThresholdTools, type Registration } from "./webmcp/register";
import { TOOL_NAMES } from "./webmcp/tools";

export default function App() {
  const state = useDesk();
  const [selectedId, setSelectedId] = useState("act_deposit");
  const [webmcp, setWebmcp] = useState<Registration>({
    status: "missing",
    surface: null,
    tools: [],
  });

  useEffect(() => {
    const controller = new AbortController();
    void registerThresholdTools(controller.signal).then(setWebmcp);
    return () => controller.abort();
  }, []);

  const waiting = useMemo(
    () => state.proposals.filter((item) => item.status === "pending" || item.status === "amended"),
    [state.proposals],
  );
  const ready = useMemo(
    () => state.proposals.filter((item) => item.status === "approved"),
    [state.proposals],
  );
  const denied = useMemo(
    () => state.proposals.filter((item) => item.status === "denied"),
    [state.proposals],
  );
  const reviewable = [...waiting, ...ready];

  return (
    <div className="page">
      <a className="skip" href="#desk">
        Skip to desk
      </a>
      <header className="mast">
        <div className="brand">
          <Mark className="mark" />
          <div>
            <p className="wordmark">Threshold</p>
            <p className="tag">Nothing irreversible crosses without you.</p>
          </div>
        </div>
        <div className="mast-meta">
          <span className={`signal-dot is-${webmcp.status}`}>
            WebMCP {webmcp.status}
            {webmcp.surface ? ` · ${webmcp.surface}` : ""}
          </span>
          <span className="count-chip">{waiting.length} waiting</span>
          <span className="count-chip">{ready.length} ready</span>
        </div>
      </header>

      <section className="hero">
        <p className="kicker">OpenAI WebMCP Challenge · Harbor desk</p>
        <h1>A live desk a person and an agent share.</h1>
        <p className="hero-copy">
          The agent proposes structured actions. Pay, send, grant, and delete sit on this side of
          the rail until you approve, amend, or deny. Execute is a second step — and irreversible
          kinds still ask you to confirm. The page you are looking at is the same object the agent
          is holding.
        </p>
        <ul className="hero-points">
          <li>Sample queue is already loaded. No account.</li>
          <li>Tools mutate this React store. The ledger moves instantly.</li>
          <li>ChatGPT in-app browser, or Chrome 149+ with the WebMCP flag.</li>
        </ul>
      </section>

      <main id="desk" className="desk">
        <section className="blotter">
          <div className="section-head">
            <h2>On the threshold</h2>
            <p>Waiting slips. Approve does not execute.</p>
          </div>
          <div className="slip-grid">
            {waiting.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                highlighted={state.highlightId === proposal.id}
                selected={selectedId === proposal.id}
                onSelect={() => setSelectedId(proposal.id)}
              />
            ))}
            {waiting.length === 0 ? <p className="empty">The rail is clear. Propose something new.</p> : null}
          </div>

          <div className="rail" aria-hidden="true">
            <span>the gate</span>
          </div>

          <div className="section-head">
            <h2>Cleared to cross</h2>
            <p>Approved. Still needs execute — and a confirm if irreversible.</p>
          </div>
          <div className="slip-grid">
            {ready.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                highlighted={state.highlightId === proposal.id}
                selected={selectedId === proposal.id}
                onSelect={() => setSelectedId(proposal.id)}
              />
            ))}
            {ready.length === 0 ? <p className="empty">Nothing approved yet.</p> : null}
          </div>

          {denied.length ? (
            <details className="denied-bin">
              <summary>Denied ({denied.length})</summary>
              <ul>
                {denied.map((item) => (
                  <li key={item.id}>
                    <strong>{item.id}</strong> {item.title}
                    {item.denialReason ? ` — ${item.denialReason}` : ""}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          <div className="section-head">
            <h2>Through the gate</h2>
            <p>Receipts written when execute succeeded.</p>
          </div>
          <div className="receipts">
            {state.receipts.map((receipt) => (
              <article key={receipt.id} className="receipt">
                <span className="stamp">{receipt.kind.toUpperCase()}</span>
                <h3>{receipt.title}</h3>
                <p>{receipt.outcome}</p>
                <p className="receipt-meta">
                  {receipt.id} · {formatClock(receipt.at)} · from {receipt.actionId}
                </p>
              </article>
            ))}
          </div>
        </section>

        <aside className="side">
          <section className="panel">
            <div className="section-head">
              <h2>Ledger</h2>
              <p>What moved, in the order a judge can watch.</p>
            </div>
            <ActivityFeed items={state.activity} />
          </section>

          <section className="panel">
            <div className="section-head">
              <h2>Policy</h2>
              <p>{state.policy.note}</p>
            </div>
            <div className="toggles">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={state.policy.agentMayApprove}
                  onChange={(event) =>
                    desk.setPolicy({ agent_may_approve: event.target.checked }, "human")
                  }
                />
                Agents may approve
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={state.policy.confirmIrreversible}
                  onChange={(event) =>
                    desk.setPolicy({ confirm_irreversible: event.target.checked }, "human")
                  }
                />
                Confirm irreversible execute
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={state.policy.quietHours}
                  onChange={(event) => desk.setPolicy({ quiet_hours: event.target.checked }, "human")}
                />
                Quiet hours (block execute)
              </label>
            </div>
          </section>

          <section className="panel">
            <ReviewForm proposals={reviewable} selectedId={selectedId} onSelectedId={setSelectedId} />
          </section>

          <section className="panel tools-panel">
            <div className="section-head">
              <h2>Registered tools</h2>
              <p>
                {webmcp.status === "live"
                  ? `Imperative API on ${webmcp.surface}.modelContext`
                  : "WebMCP not in this browser — the console still drives the same UI."}
              </p>
            </div>
            <ul className="tool-list">
              {TOOL_NAMES.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </section>
        </aside>
      </main>

      <ToolConsole />

      <footer className="colophon">
        <p>
          Threshold · Illuminfti · MIT ·{" "}
          <a href="https://github.com/Illuminfti/threshold">github.com/Illuminfti/threshold</a>
        </p>
        <button type="button" className="btn ghost" onClick={() => desk.reset()}>
          Reset sample desk
        </button>
      </footer>
    </div>
  );
}
