import React, { useEffect, useState } from "react";
import { useForm } from "@inertiajs/react";
import { CommitTable } from "../../components/CommitsTable";
import FileTimeTree from "../../components/FileTimeTree";
import { FaInfoCircle, FaChevronRight } from "react-icons/fa";
import PreviousShips from "../../components/previous-ships";

const exactTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" });
};

export const reveal = (i) => ({ "--i": i });

const num = (v) => {
  const n = Number(typeof v === "object" && v !== null ? v.hours : v);
  return Number.isFinite(n) ? n : 0;
};

const fmt = (v) => parseFloat(num(v).toPrecision(12));

const pct = (v) => parseFloat(num(v).toFixed(2));

const buttonClass =
  "bg-(--hc-surface) text-(--hc-foreground) border border-(--hc-border) flex-1 py-1.5 px-3 flex gap-1.5 items-center justify-center rounded-md text-sm no-underline " +
  "transition-[background-color,transform] duration-(--hc-duration-base) ease-(--hc-ease-out) " +
  "hover:bg-(--hc-surface-hover) motion-safe:active:translate-y-0";

const textareaClass =
  "border border-(--hc-border) bg-(--hc-bg) rounded-md outline-none! shadow-none! focus:outline-none! focus-visible:outline-none! focus:shadow-none! px-2 py-2.5";

const decisionClass =
  "text-sm py-1.5 w-sm mx-auto rounded-sm disabled:opacity-50";

const useReady = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready;
};

const InfoSection = ({ title, rows, className = "" }) => (
  <details
    className={`hc-reveal group text-sm border border-(--hc-border) rounded-md ${className}`}
    style={reveal(8)}
  >
    <summary className="flex cursor-pointer select-none list-none items-center justify-between rounded-md px-3 py-2 hover:bg-(--hc-surface-hover) [&::-webkit-details-marker]:hidden">
      <hc-heading level="6">{title}</hc-heading>
      <FaChevronRight
        aria-hidden="true"
        className="text-(--hc-muted) transition-transform group-open:rotate-90 motion-reduce:transition-none"
      />
    </summary>

    <dl className="m-0 flex flex-col gap-1 border-t border-(--hc-border) px-3 py-2.5">
      {rows.map(([label, value]) => (
        <div key={label} className="flex flex-wrap gap-x-2">
          <dt className="text-(--hc-muted)">{label}:</dt>
          <dd className="m-0 min-w-0 break-all">{value}</dd>
        </div>
      ))}
    </dl>
  </details>
);

const UsageBar = ({ ai: aiRaw, human: humanRaw }) => {
  const ai = num(aiRaw);
  const human = num(humanRaw);
  const ready = useReady();

  const total = ai + human;
  if (!total) return null;

  const aiPct = (ai / total) * 100;
  const humanPct = 100 - aiPct;

  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={`${pct(humanPct)}% human coding, ${pct(aiPct)}% AI coding`}
        className="flex h-3 w-full overflow-hidden rounded-full bg-(--hc-surface-hover)"
      >
        <div
          className="h-full bg-(--hc-blue) transition-[width] duration-(--hc-duration-slow) ease-(--hc-ease-out) motion-reduce:transition-none"
          style={{ width: ready ? `${humanPct}%` : 0 }}
        />
        <div
          className="h-full bg-(--hc-red) transition-[width] duration-(--hc-duration-slow) ease-(--hc-ease-out) motion-reduce:transition-none"
          style={{ width: ready ? `${aiPct}%` : 0 }}
        />
      </div>

      <div className="flex justify-between text-sm text-(--hc-muted)">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-(--hc-blue)" />
          Human {pct(humanPct)}% · {fmt(human)}h
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-(--hc-red)" />
          AI {pct(aiPct)}% · {fmt(ai)}h
        </span>
      </div>
    </div>
  );
};

const AdjustedBar = ({ original_time, adjusted_time }) => {
  const original = num(original_time);
  const adjusted = num(adjusted_time);
  const ready = useReady();

  if (!original) return null;

  const awardedPts = Math.max(0, Math.min((adjusted / original) * 100, 100));

  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={`Awarded Time: ${pct(awardedPts)}%`}
        className="flex h-3 w-full overflow-hidden rounded-full bg-(--hc-surface-hover)"
      >
        <div
          className="h-full bg-(--hc-blue) transition-[width] duration-(--hc-duration-slow) ease-(--hc-ease-out) motion-reduce:transition-none"
          style={{ width: ready ? `${awardedPts}%` : 0 }}
        />
      </div>

      <div className="flex justify-between text-sm text-(--hc-muted)">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-(--hc-blue)" />
          Awarded Time {pct(awardedPts)}%
        </span>
      </div>
    </div>
  );
};





const Show = ({ ship, previous_ships_project }) => {
  const tracked = num(ship.human_coding) + num(ship.ai_coding);
  const totalHours = tracked || num(ship.original_time);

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
    <div className="mx-auto flex w-full flex-col py-12 lg:h-dvh lg:flex-row">
      <hc-section className="min-h-0 min-w-0 lg:flex-4">
        <div className="flex flex-col gap-4">
          <hc-kicker className="hc-reveal" style={reveal(0)}>
            Reviewing
          </hc-kicker>

          <img
            src={ship.thumbnail_url}
            alt={ship.name}
            className="hc-reveal w-full mb-3 max-w-xs aspect-video object-cover rounded-lg transition-transform duration-(--hc-duration-medium) ease-(--hc-ease-playful) motion-safe:hover:scale-[1.02]"
            style={reveal(1)}
          />

          <div className="flex flex-col gap-2.5">
            <hc-heading size={4} className="hc-reveal" style={reveal(2)}>
              {ship.name}
            </hc-heading>

            <p
              className="hc-reveal text-sm text-(--hc-muted) flex items-center gap-2"
              style={reveal(3)}
            >
              <img
                src={ship.profile_picture}
                alt={ship.display_name}
                className="w-5 h-5 rounded-full"
              />
              {ship.display_name}
            </p>

            <p
              className="hc-reveal text-base text-(--hc-muted)"
              style={reveal(4)}
            >
              {ship.description}
            </p>

            <div className="hc-reveal flex gap-2 w-full" style={reveal(5)}>
              <a
                className={buttonClass}
                style={{ textDecoration: "none" }}
                href={ship.github_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <hc-icon glyph="github" size={20}></hc-icon>
                GitHub
              </a>
              <a
                className={buttonClass}
                style={{ textDecoration: "none" }}
                href={ship.demo_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <hc-icon glyph="external" size={20}></hc-icon>
                Demo
              </a>
            </div>

            <hr className="hc-reveal m-0" style={reveal(6)} />

            <div className="hc-reveal flex flex-col gap-1.5" style={reveal(7)}>
              <hc-heading level="5">AI Declaration</hc-heading>
              <p className="text-sm text-(--hc-muted)">{ship.ai_declaration}</p>
            </div>

            {totalHours > 0 && (
              <div className="hc-reveal my-3 flex flex-col" style={reveal(9)}>
                <hc-kicker>Time Spent</hc-kicker>
                <hc-heading
                  level="3"
                  className="flex items-center gap-1 mt-3 mb-5"
                >
                  {fmt(totalHours)} hours total
                </hc-heading>
                <UsageBar ai={ship.ai_coding} human={ship.human_coding} />
              </div>
            )}
          </div>

          {num(ship.original_time) > 0 && (
            <div
              className="hc-reveal my-3 flex flex-col gap-1"
              style={reveal(9)}
            >
              <hc-kicker>Adjusted Time</hc-kicker>
              <label
                className="flex items-baseline gap-2 mt-3 mb-5"
                style={{ fontSize: "34px" }}
              >
                <input
                  type="number"
                  min="0"
                  step="any"
                  aria-label="Adjusted hours"
                  value={data.adjusted_time}
                  onChange={(e) => setData("adjusted_time", e.target.value)}
                  onBlur={(e) =>
                    setData("adjusted_time", num(e.target.value).toFixed(2))
                  }
                  className="bg-transparent border-0 border-b border-dashed border-(--hc-border) p-0"
                  style={{ font: "inherit", fieldSizing: "content" }}
                />
                <span>hours total</span>
              </label>
              <AdjustedBar
                original_time={ship.original_time}
                adjusted_time={data.adjusted_time}
              />
                <p className="text-sm flex items-center gap-1 mt-4! text-black bg-yellow-200 px-3 py-2 rounded-sm">
                  <FaInfoCircle className="text-black"/>Original Adjusted Time: {fmt(ship.adjusted_time.toFixed(2))} hours
                </p>

            </div>
          )}
        </div>

        <InfoSection
  title="Submitter Info"
  className="my-2"
  rows={[
    ["Submitter Name", ship.user_name],
    ["Submitter Email", ship.email],
    ["Submitter Slack ID", ship.slack_id],
  ]}
/>

<InfoSection
  title="Other Info"
  className="mb-2 mt-3"
  rows={[
    ["External Project ID", ship.external_project_id],
    ["External Ship ID", ship.external_ship_id],
    ["Hackatime Start Date", exactTime(ship.hackatime_start_date)],
    ["Hackatime End Date", exactTime(ship.hackatime_end_date)],
    ["Total Cost", `$${ship.cost}`],
  ]}
/>
{previous_ships_project?.length > 0 && (
  <PreviousShips ships={previous_ships_project} className="mb-2 mt-3" />
)}
      </hc-section>

      {ship.automated_review_status === "completed" && (
        <hc-section className="min-h-0 min-w-0 lg:flex-6">
          {ship.time_spent_per_file?.length > 0 && (
            <>
              <FileTimeTree files={ship.time_spent_per_file} />
              <hr className="m-0 my-4" />
            </>
          )}

          <div className="flex flex-col gap-3 lg:overflow-y-auto">
            <hc-heading level="5">Commits ({ship.commits?.length})</hc-heading>
            {ship.commits && (
              <CommitTable
                commits={[...ship.commits].sort(
                  (a, b) => new Date(b.committed_at) - new Date(a.committed_at),
                )}
              />
            )}
          </div>
          <hr className="hc-reveal m-0" style={reveal(6)} />

          <div className="flex flex-col mb-4 gap-3">
            <hc-heading level="5">Audit Notes</hc-heading>
            <textarea
              aria-label="Audit notes"
              className={textareaClass}
              placeholder="Add audit notes..."
              style={{ fontSize: "16px" }}
              rows="7"
              value={data.internal_audit_note}
              onChange={(e) => setData("internal_audit_note", e.target.value)}
            />

            <hc-heading level="5" className="mt-7">
              Feedback
            </hc-heading>
            <textarea
              aria-label="Feedback"
              className={textareaClass}
              placeholder="Add feedback..."
              style={{ fontSize: "16px" }}
              value={data.public_justification}
              onChange={(e) => setData("public_justification", e.target.value)}
            />

            {Object.entries(errors).map(([field, message]) => (
              <p key={field} className="text-sm text-(--hc-red)">
                {field.replaceAll("_", " ")}: {[].concat(message).join(", ")}
              </p>
            ))}

            <div className="flex gap-3 mt-3 text-white">
              <button
                type="button"
                disabled={processing}
                onClick={() => decide("approved")}
                className={`${decisionClass} bg-(--hc-green) hover:bg-green-500`}
              >
                Approve
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => decide("changes_requested")}
                className={`${decisionClass} bg-(--hc-yellow) hover:bg-yellow-500`}
              >
                Request Changes
              </button>
              <button
                type="button"
                disabled={processing}
                onClick={() => decide("rejected")}
                className={`${decisionClass} bg-(--hc-red) hover:bg-red-600`}
              >
                Reject
              </button>
            </div>
          </div>
        </hc-section>
      )}
    </div>
  );
};

export default Show;