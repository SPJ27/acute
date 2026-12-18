import {  Link } from "@inertiajs/react";
import { FaChevronRight } from "react-icons/fa";
import { reveal } from "../../javascript/pages/review/show.jsx";
const STATUS_STYLES = {
  approved: "bg-(--hc-green)/15 text-(--hc-green)",
  changes_requested: "bg-(--hc-yellow)/15 text-(--hc-yellow)",
  rejected: "bg-(--hc-red)/15 text-(--hc-red)",
  pending: "bg-(--hc-yellow)/15 text-(--hc-yellow)",
    pending_automated: "bg-(--hc-cyan)/15 text-(--hc-cyan)",
};

const shortDate = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString(undefined, { dateStyle: "medium" });
};

const StatusBadge = ({ status }) => {
  const label = status ? status.replaceAll("_", " ") : "pending";
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
        STATUS_STYLES[status] ?? "bg-(--hc-surface-hover) text-(--hc-muted)"
      }`}
    >
      {label}
    </span>
  );
};

const PreviousShips = ({ ships, className = "" }) => (
  <details
    open
    className={`hc-reveal group text-sm border border-(--hc-border) rounded-md ${className}`}
    style={reveal(8)}
  >
    <summary className="flex cursor-pointer select-none list-none items-center justify-between rounded-md px-3 py-2 hover:bg-(--hc-surface-hover) [&::-webkit-details-marker]:hidden">
      <span className="flex items-center gap-2">
        <hc-heading level="6">Previous Ships</hc-heading>
        <span className="rounded-full bg-(--hc-surface-hover) px-2 text-xs text-(--hc-muted)">
          {ships.length}
        </span>
      </span>
      <FaChevronRight
        aria-hidden="true"
        className="text-(--hc-muted) transition-transform group-open:rotate-90 motion-reduce:transition-none"
      />
    </summary>

    <ul className="m-0 flex list-none flex-col gap-1 border-t border-(--hc-border) p-1.5">
      {ships.map((s) => (
        <li key={s.id}>
          <Link
            href={`/review/${s.id}`}
            className="flex items-center justify-between gap-3 rounded-md px-2.5 py-2 no-underline! text-(--hc-foreground) transition-colors duration-(--hc-duration-base) hover:bg-(--hc-surface-hover)"
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{s.name}</span>
              <span className="text-xs text-(--hc-muted)">
                #{s.id} · {shortDate(s.created_at)}
              </span>
            </span>
            <StatusBadge status={s.manual_verification_status} />
          </Link>
        </li>
      ))}
    </ul>
  </details>
);

export default PreviousShips;