import { formatClock } from "../lib/ids";
import type { Activity } from "../types";

export function ActivityFeed({ items }: { items: Activity[] }) {
  return (
    <ol className="ledger" aria-live="polite">
      {items.map((item) => (
        <li key={item.id} className={`ledger-row actor-${item.actor}`}>
          <span className="ledger-when">{formatClock(item.at)}</span>
          <span className="ledger-who">{item.actor}</span>
          <span className="ledger-text">{item.text}</span>
          {item.objectId ? <span className="ledger-id">{item.objectId}</span> : null}
        </li>
      ))}
    </ol>
  );
}
