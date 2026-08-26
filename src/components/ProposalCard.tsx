import { formatClock, formatKind } from "../lib/ids";
import { desk } from "../store";
import type { Proposal } from "../types";

type Props = {
  proposal: Proposal;
  highlighted: boolean;
  selected: boolean;
  onSelect: () => void;
};

export function ProposalCard({ proposal, highlighted, selected, onSelect }: Props) {
  const waiting = proposal.status === "pending" || proposal.status === "amended";
  const ready = proposal.status === "approved";

  return (
    <article
      className={`slip ${highlighted ? "is-hot" : ""} ${selected ? "is-selected" : ""}`}
      data-kind={proposal.kind}
      data-status={proposal.status}
    >
      <button type="button" className="slip-hit" onClick={onSelect} aria-pressed={selected}>
        <header className="slip-top">
          <span className="stamp">{formatKind(proposal.kind)}</span>
          <span className={`pill status-${proposal.status}`}>{proposal.status}</span>
        </header>
        <h3>{proposal.title}</h3>
        <p>{proposal.summary}</p>
        <dl className="meta">
          <div>
            <dt>id</dt>
            <dd>{proposal.id}</dd>
          </div>
          {proposal.amount != null ? (
            <div>
              <dt>amount</dt>
              <dd>
                {proposal.currency ?? "USD"} {proposal.amount}
              </dd>
            </div>
          ) : null}
          <div>
            <dt>from</dt>
            <dd>{proposal.proposedBy}</dd>
          </div>
          <div>
            <dt>when</dt>
            <dd>{formatClock(proposal.updatedAt)}</dd>
          </div>
        </dl>
        {proposal.irreversible ? <p className="gate-note">Irreversible — stays here until you decide.</p> : null}
        {proposal.amendment ? <p className="amend-note">Note: {proposal.amendment}</p> : null}
        {proposal.denialReason ? <p className="deny-note">{proposal.denialReason}</p> : null}
      </button>
      <footer className="slip-actions">
        {waiting ? (
          <>
            <button type="button" className="btn moss" onClick={() => desk.approveAction({ action_id: proposal.id }, "human")}>
              Approve
            </button>
            <button type="button" className="btn ghost" onClick={onSelect}>
              Amend
            </button>
            <button
              type="button"
              className="btn signal"
              onClick={() => desk.denyAction({ action_id: proposal.id, reason: "Denied from the desk." }, "human")}
            >
              Deny
            </button>
          </>
        ) : null}
        {ready ? (
          <button type="button" className="btn brass" onClick={() => desk.executeAction({ action_id: proposal.id }, "human")}>
            Execute
          </button>
        ) : null}
      </footer>
    </article>
  );
}
