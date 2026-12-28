import React from "react";
import { Link } from "@inertiajs/react";
import { FaChevronRight } from "react-icons/fa";

const reveal = (i) => ({ "--i": i });

const STATUS_STYLES = {
  approved: "bg-(--hc-green)/15 text-(--hc-green)",
  changes_requested: "bg-(--hc-yellow)/15 text-yellow-700",
  rejected: "bg-(--hc-red)/15 text-(--hc-red)",
};

const num = (v) => {
  const n = Number(typeof v === "object" && v !== null ? v.hours : v);
  return Number.isFinite(n) ? n : null;
};

const formatDate = (iso, withTime = false) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  });
};

const StatusBadge = ({ status }) => (
  <span
    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
      STATUS_STYLES[status] ?? "bg-(--hc-surface-hover) text-(--hc-muted)"
    }`}
  >
    {status ? status.replaceAll("_", " ") : "pending"}
  </span>
);

const Field = ({ label, children }) =>
  children ? (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-(--hc-muted)">{label}</dt>
      <dd className="m-0 min-w-0 whitespace-pre-wrap break-words">{children}</dd>
    </div>
  ) : null;

const ShipRow = ({ ship }) => {
  const hours = num(ship.adjusted_time);

  return (
    <li>
      <details className="group/ship rounded-md border border-(--hc-border)">
        <summary className="flex cursor-pointer select-none list-none items-center justify-between gap-3 rounded-md px-2.5 py-1 hover:bg-(--hc-surface-hover) [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-col">
            <span className="truncate m-0 font-sm text-sm">{ship.name}</span>
            <span className="text-xs m-0 text-(--hc-muted)">
              #{ship.id} · {formatDate(ship.created_at)}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <StatusBadge status={ship.manual_verification_status} />
            <FaChevronRight
              aria-hidden="true"
              className="text-xs text-(--hc-muted) transition-transform group-open/ship:rotate-90 motion-reduce:transition-none"
            />
          </span>
        </summary>

        <dl className="m-0 flex flex-col gap-3 border-t border-(--hc-border) px-3 py-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Adjusted time">
              {hours !== null ? `${parseFloat(hours.toFixed(2))} hours` : null}
            </Field>
            <Field label="Reviewed by">{ship.reviewed_by}</Field>
            <Field label="Reviewed at">
              {formatDate(ship.manual_verification_completed_at, true)}
            </Field>
          </div>

          <Field label="Audit note">{ship.internal_audit_note}</Field>
          <Field label="Feedback to submitter">{ship.public_justification}</Field>

          {!ship.manual_verification_status && (
            <p className="m-0 text-xs text-(--hc-muted)">Not reviewed yet.</p>
          )}

          <Link
            href={`/review/${ship.id}`}
            className="text-xs text-(--hc-blue) no-underline hover:underline"
          >
            Open full review →
          </Link>
        </dl>
      </details>
    </li>
  );
};

const PreviousShips = ({ ships, className = "" }) => (
  <details
    closed
    className={`hc-reveal group text-sm border border-(--hc-border) rounded-md ${className}`}
    style={reveal(8)}
  >
    <summary className="flex cursor-pointer select-none list-none items-center justify-between rounded-md px-3 py-2 hover:bg-(--hc-surface-hover) [&::-webkit-details-marker]:hidden">
      <span className="flex items-center gap-2">
        <span className="m-0 text-sm font-medium">Previous Ships</span>
        <span className="rounded-full bg-(--hc-surface-hover) px-2 text-xs text-(--hc-muted)">
          {ships.length}
        </span>
      </span>
      <FaChevronRight
        aria-hidden="true"
        className="text-(--hc-muted) transition-transform group-open:rotate-90 motion-reduce:transition-none"
      />
    </summary>

    <ul className="m-0 flex list-none flex-col gap-1.5 border-t border-(--hc-border) p-1.5">
      {ships.map((s) => (
        <ShipRow key={s.id} ship={s} />
      ))}
    </ul>
  </details>
);

export default PreviousShips;