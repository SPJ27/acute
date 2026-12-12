import React, { useEffect, useState } from "react";
import { CommitTable } from "../../components/CommitsTable";
import FileTimeTree from "../../components/FileTimeTree";

const reveal = (i) => ({ "--i": i });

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

const UsageBar = ({ ai: aiRaw, human: humanRaw }) => {
  const ai = num(aiRaw);
  const human = num(humanRaw);

  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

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

  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const total = original + adjusted
  if (!total) return null;

  const awardedPts = (adjusted / total) * 100;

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

const Show = ({ ship, user }) => {
  const tracked = num(ship.human_coding) + num(ship.ai_coding);
  const totalHours = tracked || num(ship.original_time);

  return (
    <div className="mx-auto flex w-full flex-col py-12 lg:h-dvh lg:flex-row">
      <hc-section className="min-h-0 min-w-0 lg:flex-4 h-200 lg:overflow-y-auto">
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
              <>
                <div
                  className="hc-reveal my-3 flex flex-col"
                  style={reveal(9)}
                >
                  <hc-kicker>Time Spent</hc-kicker>
                  <hc-heading level="3" className="flex items-center gap-1 mt-3 mb-5">
                    {fmt(totalHours)} hours total
                  </hc-heading>
                  <UsageBar ai={ship.ai_coding} human={ship.human_coding} />
                </div>
              </>
            )}
          </div>
            {ship.original_time - ship.adjusted_time > 0 && (
              <>
                <div
                  className="hc-reveal my-3 flex flex-col gap-1"
                  style={reveal(9)}
                >
                  <hc-kicker>Adjusted Time</hc-kicker>
                  <hc-heading level="3" className="flex items-center gap-1 mt-3 mb-5">
                    {ship.adjusted_time.toFixed(2)} hours total
                  </hc-heading>
                  <AdjustedBar original_time={ship.original_time} adjusted_time={ship.adjusted_time} />
                </div>
              </>
            )}
          </div>
            
      </hc-section>

      {ship.automated_review_status === "completed" && (
        <hc-section className="min-h-0 min-w-0 lg:flex-6 ">
          {ship.time_spent_per_file && ship.time_spent_per_file.length > 0 && (
            <>
              <FileTimeTree files={ship.time_spent_per_file} />
              <hr className="m-0 my-4" />
            </>
          )}

          <div className="flex flex-col gap-3 lg:overflow-y-auto">
            <hc-heading level="5">Commits ({ship.commits && ship.commits.length})</hc-heading>
            {ship.commits && <CommitTable commits={ship.commits.sort((a, b) => new Date(b.committed_at) - new Date(a.committed_at))} />}
          </div>
                    <hr className="hc-reveal m-0" style={reveal(6)} />


        <form className=" flex flex-col mb-4 gap-3">
                    <hc-heading level="5" className="">Audit Notes</hc-heading>

          <textarea className="border border-(--hc-border) bg-(--hc-bg) rounded-md outline-none! shadow-none! focus:outline-none! focus-visible:outline-none! focus:shadow-none! text-xs px-2 py-2.5" placeholder="Add audit notes..." style={{ fontSize: "16px", focus: "none" }} value={ship.internal_audit_note} rows="7"> </textarea>
          <hc-heading level="5" className="mt-7">Feedback</hc-heading>

          <textarea className="border border-(--hc-border) bg-(--hc-bg) rounded-md outline-none! shadow-none! focus:outline-none! focus-visible:outline-none! focus:shadow-none! text-xs px-2 py-2.5" placeholder="Add feedback..." style={{ fontSize: "16px", focus: "none" }}> </textarea>
          <div className="flex gap-3 mt-3 text-[16px] text-white">
          <button className="text-sm bg-(--hc-green)  py-1.5 w-sm mx-auto rounded-sm hover:bg-green-500">Approve</button>
          <button className="text-sm bg-(--hc-yellow) py-1.5 w-sm mx-auto rounded-sm hover:bg-yellow-500">Request Changes</button>
          <button className="text-sm bg-(--hc-red) py-1.5 w-sm mx-auto rounded-sm hover:bg-red-600">Reject</button>
          </div>
        </form>
      </hc-section>)}
    </div>
  );
};
export default Show;