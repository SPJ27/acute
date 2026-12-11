const exactTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" });
};

const formatDuration = (seconds) => {
  const total = Math.round(Number(seconds));
  if (!Number.isFinite(total) || total < 0) return "—";
  if (total === 0) return "0s";
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return m ? `${h}h ${m}m` : `${h}h`;
  if (m > 0) return s ? `${m}m ${s}s` : `${m}m`;
  return `${s}s`;
};

const TimeBadge = ({ total, adjusted }) => {

  return (
    <div className="flex items-center gap-1">
    <input type="text" value={(adjusted/3600).toFixed(1)} className="py-0 w-12 border border-(--hc-border) bg-(--hc-surface) text-xs leading-none tabular-nums focus:outline-none" />/<span>{(total/3600).toFixed(1)} hrs</span>
  </div>
  );
};

export const CommitTable = ({ commits }) => {
  if (commits.length === 0) {
    return (
      <p className="text-sm text-(--hc-muted)">
        No commits found since the start date.
      </p>
    );
  }

  return (
    <ul className="m-0 max-h-[55vh] px-2.5 py-2 list-none divide-y divide-(--hc-border) overflow-auto rounded-md border border-(--hc-border) p-0">
      {commits.map((c) => (
        <li
          key={c.sha}
          className={`flex flex-col gap-1.5 px-3 py-2 transition-colors duration-(--hc-duration-fast) ${c.total_seconds > c.adjusted_seconds ? 'bg-yellow-50 hover:bg-yellow-100' : 'hover:bg-(--hc-surface-hover)'}`}
        >
          <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3.5 leading-snug!">
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs leading-snug!"
              style={{ textDecoration: "none" }}
            >
              {c.sha.slice(0, 7)}
            </a>
            <p className="m-0! min-w-0 text-sm leading-snug! wrap-break-word text-(--hc-foreground)">
              {c.message}
            </p>
            <span className="flex items-center gap-2.5 whitespace-nowrap font-mono text-xs leading-snug! tabular-nums">
              <TimeBadge total={c.total_seconds} adjusted={c.adjusted_seconds} />
            </span>
          </div>

          <div className="m-0! flex items-center justify-between text-xs leading-snug! text-(--hc-muted)">
            <span className="flex min-w-0 items-center gap-1.5">
              {c.author_avatar_url && (
                <img
                  src={c.author_avatar_url}
                  alt=""
                  width={16}
                  height={16}
                  loading="lazy"
                  className="h-4 w-4 shrink-0 rounded-full"
                />
              )}
              <span className="truncate">{c.author ?? "Unknown"}</span>
              •
              <time
              dateTime={c.committed_at}
              title={c.committed_at}
              className="whitespace-nowrap"
            >
              {exactTime(c.committed_at)}
            </time>
            </span>
            <span className="flex items-center gap-2.5 whitespace-nowrap font-mono text-xs leading-snug! tabular-nums">
              <span className="text-green-700">+{c.additions ?? 0}</span>
              <span className="text-red-500">-{c.deletions ?? 0}</span>
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
};