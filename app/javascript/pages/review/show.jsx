import React, { useEffect, useState } from "react";
import { useForm } from "@inertiajs/react";
import { CommitTable } from "../../components/commits-table";
import FileTimeTree from "../../components/file-time-tree";
import { FaInfoCircle, FaChevronRight } from "react-icons/fa";
import PreviousShips from "../../components/previous-ships";
import GithubProfile from "../../components/github-profile"
import ReviewStatus from "../../components/review-status";

const exactTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const reveal = (i) => ({ "--i": i });

const num = (v) => {
  const n = Number(typeof v === "object" && v !== null ? v.hours : v);
  return Number.isFinite(n) ? n : 0;
};

const fmt = (v) => parseFloat(num(v).toPrecision(12));
const pct = (v) => parseFloat(num(v).toFixed(2));

const useReady = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready;
};

const linkButtonClass =
  "bg-(--hc-surface) text-(--hc-foreground) border border-(--hc-border) flex-1 py-1 px-2 flex gap-1.5 items-center justify-center rounded-md text-xs no-underline! " +
  "transition-[background-color] duration-(--hc-duration-base) ease-(--hc-ease-out) hover:bg-(--hc-surface-hover)";

const textareaClass =
  "w-full bg-(--hc-bg) rounded-md px-2 py-1.5 text-sm! " +
  "border border-(--hc-border)! hover:border-(--hc-border)! focus:border-(--hc-border)! focus-visible:border-(--hc-border)! " +
  "outline-none! focus:outline-none! focus-visible:outline-none! " +
  "[box-shadow:none]! hover:[box-shadow:none]! focus:[box-shadow:none]! focus-visible:[box-shadow:none]!";

const decisionClass =
  "flex-1 text-sm! py-1 rounded-md text-white! disabled:opacity-50";

const columnClass = "min-h-0 min-w-0 lg:overflow-y-auto lg:px-5";

const Panel = ({ title, aside, delay = 0, className = "", children }) => (
  <section
    className={`hc-reveal flex flex-col gap-2 ${className}`}
    style={reveal(delay)}
  >
    {(title || aside) && (
      <div className="flex items-center justify-between gap-2">
        {title && <hc-kicker>{title}</hc-kicker>}
        {aside}
      </div>
    )}
    {children}
  </section>
);

const InfoSection = ({ title, rows, open = false, className = "" }) => (
  <details
    open={open}
    className={`hc-reveal group text-xs border border-(--hc-border) rounded-md ${className}`}
    style={reveal(8)}
  >
    <summary className="flex cursor-pointer select-none list-none items-center justify-between rounded-md px-2.5 py-3 hover:bg-(--hc-surface-hover) [&::-webkit-details-marker]:hidden">
      <span className="text-sm font-medium leading-none">{title}</span>
      <FaChevronRight
        aria-hidden="true"
        className="text-[10px] text-(--hc-muted) transition-transform group-open:rotate-90 motion-reduce:transition-none"
      />
    </summary>

    <dl className="m-0 flex flex-col gap-1 border-t border-(--hc-border) px-2.5 py-2">
      {rows.map(([label, value]) => (
        <div key={label} className="flex flex-wrap gap-x-2">
          <dt className="text-(--hc-muted)">{label}:</dt>
          <dd className="m-0 min-w-0 break-all">{value ?? "-"}</dd>
        </div>
      ))}
    </dl>
  </details>
);

const summarize = (obj, label = (k) => k) => {
  const entries = Object.entries(obj ?? {});
  return entries.length
    ? entries.map(([key, n]) => `${label(key)}: ${n}`).join(", ")
    : null;
};

const Bar = ({ segments }) => {
  const ready = useReady();
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-(--hc-surface-hover)">
      {segments.map(({ color, width }) => (
        <div
          key={color}
          className={`h-full ${color} transition-[width] duration-(--hc-duration-slow) ease-(--hc-ease-out) motion-reduce:transition-none`}
          style={{ width: ready ? `${width}%` : 0 }}
        />
      ))}
    </div>
  );
};

const Legend = ({ color, children }) => (
  <span className="flex items-center gap-1.5">
    <span className={`h-2 w-2 rounded-full ${color}`} />
    {children}
  </span>
);

const UsageBar = ({ ai: aiRaw, human: humanRaw }) => {
  const ai = num(aiRaw);
  const human = num(humanRaw);
  const total = ai + human;
  if (!total) return null;

  const aiPct = (ai / total) * 100;
  const humanPct = 100 - aiPct;

  return (
    <div
      className="flex flex-col gap-1.5"
      role="img"
      aria-label={`${pct(humanPct)}% human coding, ${pct(aiPct)}% AI coding`}
    >
      <Bar
        segments={[
          { color: "bg-(--hc-blue)", width: humanPct },
          { color: "bg-(--hc-red)", width: aiPct },
        ]}
      />
      <div className="flex justify-between text-xs text-(--hc-muted)">
        <Legend color="bg-(--hc-blue)">
          Human {pct(humanPct)}% · {fmt(human)}h
        </Legend>
        <Legend color="bg-(--hc-red)">
          AI {pct(aiPct)}% · {fmt(ai)}h
        </Legend>
      </div>
    </div>
  );
};

const AdjustedBar = ({ original_time, adjusted_time }) => {
  const original = num(original_time);
  const adjusted = num(adjusted_time);
  if (!original) return null;

  const awarded = Math.max(0, Math.min((adjusted / original) * 100, 100));

  return (
    <div
      className="flex flex-col gap-1.5"
      role="img"
      aria-label={`Awarded time: ${pct(awarded)}%`}
    >
      <Bar segments={[{ color: "bg-(--hc-blue)", width: awarded }]} />
      <div className="text-xs text-(--hc-muted)">
        <Legend color="bg-(--hc-blue)">Awarded {pct(awarded)}%</Legend>
      </div>
    </div>
  );
};

const Show = ({ ship, github_profile, previous_ships_project }) => {
  const tracked = num(ship.human_coding) + num(ship.ai_coding);
  const totalHours = tracked || num(ship.original_time);
  const automatedDone = ship.automated_review_status === "completed";
  const locked = ship.manual_verification_status !== "pending"
  const { data, setData, transform, patch, processing, errors } = useForm({
    adjusted_time: num(ship.adjusted_time ?? ship.original_time).toFixed(2),
    internal_audit_note: ship.internal_audit_note ?? "",
    public_justification: ship.public_justification ?? "",
  });

  const decide = (status) => {
    transform((values) => ({
      ...values,
      manual_verification_status: status,
    }));
    patch(`/review/${ship.id}`, { preserveScroll: true });
  };

  return (
    <div className="mx-auto grid w-full gap-8 py-6 px-5 lg:h-dvh lg:grid-cols-[19rem_minmax(0,1fr)_22rem] lg:gap-0">
      <div
        className={`${columnClass} lg:border-r lg:border-(--hc-border) lg:pl-0`}
      >
        <div className="flex flex-col gap-4 pb-6">
          <Panel title="Reviewing" delay={0}>
            <img
              src={ship.thumbnail_url}
              alt={ship.name}
              className="w-full aspect-video object-cover rounded-md"
            />
            <hc-heading level={4} className="mt-3">
              {ship.name}
            </hc-heading>
            <p className="m-0 flex items-center gap-2 text-xs text-(--hc-muted)">
              <img
                src={ship.profile_picture}
                alt=""
                className="h-4 w-4 rounded-full"
              />
              {ship.display_name}
            </p>
            <p className="m-0 text-sm text-(--hc-muted)">{ship.description}</p>
            <div className="flex gap-2 ">
              <a
                className={linkButtonClass}
                href={ship.github_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <hc-icon glyph="github" size={16}></hc-icon>
                GitHub
              </a>
              <a
                className={linkButtonClass}
                href={ship.demo_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <hc-icon glyph="external" size={16}></hc-icon>
                Demo
              </a>
            </div>
          </Panel>

          <Panel
            title="AI Declaration"
            delay={2}
            className="flex flex-col gap-1.5 mt-4"
          >
            <p className="m-0 text-xs text-(--hc-muted)">
              {ship.ai_declaration || "None provided."}
            </p>
          </Panel>

          {totalHours > 0 && (
            <Panel title="Time Spent" delay={3}>
              <hc-heading level="4" className="m-0">
                {fmt(totalHours)} hours
              </hc-heading>
              <UsageBar ai={ship.ai_coding} human={ship.human_coding} />
            </Panel>
          )}

          <div className="flex flex-col mt-4 gap-2">
            <InfoSection
              title="Submitter Info"
              rows={[
                ["Name", ship.user_name],
                ["Email", ship.email],
                ["Slack ID", ship.slack_id],
              ]}
            />
            <InfoSection
              title="Other Info"
              rows={[
                ["External Project ID", ship.external_project_id],
                ["External Ship ID", ship.external_ship_id],
                ["Hackatime Start", exactTime(ship.hackatime_start_date)],
                ["Hackatime End", exactTime(ship.hackatime_end_date)],
                ["Total Cost", `$${ship.cost}`],
              ]}
            />
            <GithubProfile profile={github_profile} />
          </div>
        </div>
      </div>

      <div className={`${columnClass} lg:border-r lg:border-(--hc-border)`}>
        <div className="flex flex-col gap-5 pb-6">
          {automatedDone ? (
            <>
            {ship.commits && (
                <Panel title={`Commits (${ship.commits.length})`} delay={2}>
                  <CommitTable
                    commits={[...ship.commits].sort(
                      (a, b) =>
                        new Date(b.committed_at) - new Date(a.committed_at),
                    )}
                  />
                </Panel>
              )}
              {ship.time_spent_per_file?.length > 0 && (
                <Panel title="Time per file" delay={1}>
                  <FileTimeTree files={ship.time_spent_per_file} />
                </Panel>
              )}

              
            </>
          ) : (
            <p className="m-0 text-sm text-(--hc-muted)">
              Automated review hasn't finished yet, so commits and file
              breakdown aren't available.
            </p>
          )}
        </div>
      </div>

      <div className="flex min-h-0 min-w-0 flex-col lg:pl-5">
        <div className="flex flex-1 flex-col gap-5 pb-4 lg:overflow-y-auto lg:pr-1">
          {num(ship.original_time) > 0 && (
            <Panel title="Adjusted Time" delay={1}>
              <label className="flex items-baseline gap-2 text-2xl">
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label="Adjusted hours"
                  value={data.adjusted_time}
                  disabled={locked}
                  onChange={(e) => setData("adjusted_time", e.target.value)}
                  onBlur={(e) =>
                    setData("adjusted_time", num(e.target.value).toFixed(2))
                  }
                  className="bg-transparent border-0 border-b border-dashed border-(--hc-border) p-0"
                  style={{ font: "inherit", fieldSizing: "content" }}
                />
                <span className="text-sm text-(--hc-muted)">hours</span>
              </label>
              <AdjustedBar
                original_time={ship.original_time}
                adjusted_time={data.adjusted_time}
              />
              <p className="m-0 flex items-center gap-1.5 rounded-md bg-yellow-200 px-2.5 py-1.5 text-xs text-black">
                <FaInfoCircle aria-hidden="true" />
                Original adjusted time:{" "}
                {fmt(ship.adjusted_time ?? ship.original_time)} hours
              </p>
            </Panel>
          )}

          {previous_ships_project?.length > 0 && (
            <PreviousShips ships={previous_ships_project} />
          )}
          {locked && (
            <ReviewStatus
              status={ship.manual_verification_status}
              reviewer={ship.reviewed_by}
              reviewedAt={ship.manual_verification_completed_at}
            />
          )}
          <Panel title="Audit Notes" delay={4}>
            <textarea
              aria-label="Audit notes"
              readOnly={locked}
              className={`${textareaClass} ${locked ? "bg-(--hc-surface-hover)! cursor-not-allowed" : ""}`}
              placeholder="Internal notes..."
              rows={5}
              value={data.internal_audit_note}
              onChange={(e) => setData("internal_audit_note", e.target.value)}
            />
          </Panel>

          <Panel title="Feedback" delay={5}>
            <textarea
              aria-label="Feedback"
              readOnly={locked}
              className={`${textareaClass} ${locked ? "bg-(--hc-surface-hover)! cursor-not-allowed" : ""}`}
              placeholder="Visible to the submitter..."
              rows={4}
              value={data.public_justification}
              onChange={(e) => setData("public_justification", e.target.value)}
            />
          </Panel>

          {Object.entries(errors).map(([field, message]) => (
            <p key={field} className="m-0 text-xs text-(--hc-red)">
              {field.replaceAll("_", " ")}: {[].concat(message).join(", ")}
            </p>
          ))}
        </div>

       {!locked && (
          <div className="flex gap-2 border-t border-(--hc-border) pb-2 pt-3">
            <button
              type="button"
              disabled={processing || !automatedDone}
              onClick={() => decide("approved")}
              className={`${decisionClass} bg-(--hc-green) hover:bg-green-500`}
          >
            Approve
          </button>
          <button
            type="button"
            disabled={processing || !automatedDone}
            onClick={() => decide("changes_requested")}
            className={`${decisionClass} text-xs! bg-(--hc-yellow) hover:bg-yellow-500`}
          >
            Request Changes
          </button>
          <button
            type="button"
            disabled={processing || !automatedDone}
            onClick={() => decide("rejected")}
            className={`${decisionClass} bg-(--hc-red) hover:bg-red-600`}
          >
            Reject
          </button>
        </div>)}
      </div>
    </div>
  );
};

export default Show;
