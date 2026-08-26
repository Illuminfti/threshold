import { type FormEvent, useEffect, useState } from "react";
import { desk } from "../store";
import type { Proposal, ToolResult } from "../types";

type Props = {
  proposals: Proposal[];
  selectedId: string;
  onSelectedId: (id: string) => void;
};

export function ReviewForm({ proposals, selectedId, onSelectedId }: Props) {
  const selected = proposals.find((item) => item.id === selectedId) ?? proposals[0];
  const [note, setNote] = useState("");
  const [summary, setSummary] = useState(selected?.summary ?? "");
  const [result, setResult] = useState<ToolResult | null>(null);

  useEffect(() => {
    setSummary(selected?.summary ?? "");
    setNote(selected?.amendment ?? "");
    setResult(null);
  }, [selected?.id, selected?.summary, selected?.amendment]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const native = event.nativeEvent as SubmitEvent;
    const actor = native.agentInvoked ? "agent" : "human";
    const form = new FormData(event.currentTarget);
    const next = desk.reviewFromForm(
      {
        action_id: String(form.get("action_id") ?? ""),
        decision: String(form.get("decision") ?? ""),
        note: String(form.get("note") ?? ""),
        summary: String(form.get("summary") ?? ""),
      },
      actor,
    );
    setResult(next);
  }

  if (!selected) {
    return <p className="empty">Nothing left to review on the blotter.</p>;
  }

  return (
    <form
      className="review-form"
      toolname="review_proposal"
      tooldescription="Human desk form to approve, deny, or amend a waiting proposal. Prefer this when a person is looking at the blotter. Does not execute."
      toolautosubmit=""
      onSubmit={onSubmit}
    >
      <header>
        <p className="kicker">Declarative WebMCP form</p>
        <h3>Review at the rail</h3>
        <p className="lede">
          Annotated with <code>toolname</code> and <code>tooldescription</code>. Same store as the
          imperative tools.
        </p>
      </header>
      <label>
        Proposal
        <select
          name="action_id"
          value={selected.id}
          toolparamdescription="Id of the proposal to review, such as act_van or act_deposit."
          onChange={(event) => onSelectedId(event.target.value)}
        >
          {proposals.map((item) => (
            <option key={item.id} value={item.id}>
              {item.id} — {item.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Decision
        <select name="decision" defaultValue="approve" toolparamdescription="approve, deny, or amend. Never executes.">
          <option value="approve">Approve (still needs execute)</option>
          <option value="amend">Amend and keep waiting</option>
          <option value="deny">Deny</option>
        </select>
      </label>
      <label>
        Summary
        <textarea
          name="summary"
          rows={3}
          value={summary}
          toolparamdescription="Updated summary shown on the shared slip."
          onChange={(event) => setSummary(event.target.value)}
        />
      </label>
      <label>
        Note
        <input
          name="note"
          value={note}
          toolparamdescription="Optional reason or amendment the ledger should show."
          onChange={(event) => setNote(event.target.value)}
        />
      </label>
      <button type="submit" className="btn brass">
        Write the decision
      </button>
      {result ? (
        <p className={`form-result ${result.ok ? "is-ok" : "is-bad"}`} role="status">
          {result.message}
        </p>
      ) : null}
    </form>
  );
}
