
import React, { useEffect, useState } from "react";
import { FaChevronRight } from "react-icons/fa";

const MAX_LANGS = 6;
const nf = new Intl.NumberFormat();

const LANG_LABELS = {
  html: "HTML",
  css: "CSS",
  scss: "SCSS",
  php: "PHP",
  sql: "SQL",
  c: "C",
  "c++": "C++",
  "c#": "C#",
  javascript: "JavaScript",
  typescript: "TypeScript",
  none: "No language",
};

const langLabel = (key) =>
  LANG_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);

const useReady = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return ready;
};

const Stat = ({ label, value }) => (
  <div className="flex min-w-0 flex-col gap-0.5 rounded-md bg-(--hc-surface) px-2.5 py-1.5">
    <span className="text-[10px] uppercase tracking-wide text-(--hc-muted)">
      {label}
    </span>
    <span className="truncate text-sm font-medium">{value}</span>
  </div>
);

const Subhead = ({ children }) => (
  <h4 className="m-0 text-[12px]! font-medium uppercase tracking-wide text-(--hc-muted)">
    {children}
  </h4>
);

const YearChart = ({ years }) => {
  const ready = useReady();
  const max = Math.max(...years.map(([, n]) => n), 1);

  return (
    <div
      className="flex flex-col gap-0.5 text-xs"
      role="img"
      aria-label={`Contributions per year: ${years
        .map(([y, n]) => `${y} ${nf.format(n)}`)
        .join(", ")}`}
    >
      <div className="flex h-10 items-end gap-0.5">
        {years.map(([year, n]) => {
          const isPeak = n === max;
          const height = n > 0 ? Math.max((n / max) * 100, 4) : 0;

          return (
            <div
              key={year}
              title={`${year}: ${nf.format(n)} contributions`}
              className="group flex h-full min-w-0 flex-1 items-end"
            >
              <div
                className={`w-full rounded-t-sm bg-(--hc-blue) transition-[height,opacity] duration-(--hc-duration-slow) ease-(--hc-ease-out) group-hover:opacity-100 motion-reduce:transition-none ${
                  isPeak ? "" : "opacity-60"
                }`}
                style={{ height: ready ? `${height}%` : 0 }}
              />
            </div>
          );
        })}
      </div>

      <div className="flex gap-0.5 border-t border-(--hc-border) pt-0.5">
        {years.map(([year]) => (
          <span
            key={year}
            className="min-w-0 flex-1 text-center text-[9px] text-(--hc-muted)"
          >
            &rsquo;{year.slice(-2)}
          </span>
        ))}
      </div>
    </div>
  );
};

const LanguageBars = ({ langs }) => {
  const ready = useReady();
  const max = Math.max(...langs.map(([, n]) => n), 1);

  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {langs.map(([name, n]) => (
        <li key={name} className="flex flex-col gap-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate">{name}</span>
            <span className="tabular-nums text-(--hc-muted)">{n}</span>
          </div>

          <div className="h-1 w-full overflow-hidden rounded-full bg-(--hc-surface-hover)">
            <div
              className="h-full rounded-full bg-(--hc-blue) transition-[width] duration-(--hc-duration-slow) ease-(--hc-ease-out) motion-reduce:transition-none"
              style={{ width: ready ? `${(n / max) * 100}%` : 0 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};

const GitHubProfile = ({ profile, username, open = false }) => {
  const contributions = Object.entries(profile?.contributions ?? {}).sort(
    ([a], [b]) => a.localeCompare(b),
  );

  const languages = Object.entries(
    profile?.reposwithlang ?? profile?.repos_with_lang ?? {},
  ).sort(([, a], [, b]) => b - a);

  const hasData = contributions.length > 0 || languages.length > 0;

  const totalContributions = contributions.reduce(
    (sum, [, n]) => sum + n,
    0,
  );

  const totalRepos = languages.reduce((sum, [, n]) => sum + n, 0);
  const since = contributions[0]?.[0]?.replace(/^y/, "");
  const topLanguage = languages.find(([name]) => name !== "none")?.[0];

  const years = contributions.map(([key, n]) => [
    key.replace(/^y/, ""),
    n,
  ]);

  const shown = languages.slice(0, MAX_LANGS);
  const rest = languages.slice(MAX_LANGS);

  const displayLangs = [
    ...shown.map(([name, n]) => [langLabel(name), n]),
    ...(rest.length
      ? [[
          `Other (${rest.length})`,
          rest.reduce((s, [, n]) => s + n, 0),
        ]]
      : []),
  ];

  return (
    <details
      open={open}
      className="hc-reveal group rounded-md border border-(--hc-border) text-xs"
      style={{ "--i": 8 }}
    >
      <summary className="flex cursor-pointer select-none list-none items-center justify-between rounded-md px-2.5 py-3 hover:bg-(--hc-surface-hover) [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-medium leading-none">
          User&rsquo;s GitHub Profile
        </span>

        <FaChevronRight
          aria-hidden="true"
          className="text-[10px] text-(--hc-muted) transition-transform group-open:rotate-90 motion-reduce:transition-none"
        />
      </summary>

      <div className="flex flex-col gap-2.5 border-t border-(--hc-border) px-2.5 py-2">
        {!hasData ? (
          <p className="m-0 text-(--hc-muted)">
            GitHub data isn&rsquo;t available for this user.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1.5">
              <Stat
                label="Contributions"
                value={nf.format(totalContributions)}
              />
              <Stat label="Active since" value={since ?? "-"} />
              <Stat label="Owned repos" value={nf.format(totalRepos)} />
              <Stat
                label="Top language"
                value={topLanguage ? langLabel(topLanguage) : "-"}
              />
            </div>

            {years.length > 0 && (
              <div className="flex flex-col gap-1">
                <Subhead>Contributions by year</Subhead>
                <YearChart years={years} />
              </div>
            )}

            {displayLangs.length > 0 && (
              <div className="flex flex-col gap-1">
                <Subhead>Repos by language</Subhead>
                <LanguageBars langs={displayLangs} />
              </div>
            )}
          </>
        )}

        {username && (
          <a
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-(--hc-muted) no-underline! hover:text-(--hc-foreground)"
          >
            View @{username} on GitHub &rarr;
          </a>
        )}
      </div>
    </details>
  );
};

export default GitHubProfile;
