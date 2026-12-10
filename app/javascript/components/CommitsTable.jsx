const exactTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" });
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
    <ul className="m-0 max-h-[70vh] px-2 list-none divide-y divide-(--hc-border) overflow-auto rounded-md border border-(--hc-border) p-0">
      {commits.map((c) => (
        <li
          key={c.sha}
          className="flex flex-col gap-1.5 px-3 py-2 transition-colors duration-(--hc-duration-fast) hover:bg-(--hc-surface-hover)"
        >
          <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3.5 leading-snug!">
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs leading-snug! underline-none"
              style={{ textDecoration: "none" }}
            >
              {c.sha.slice(0, 7)}
            </a>
            <p className="m-0! min-w-0 text-sm leading-snug! wrap-break-word text-(--hc-foreground)">
              {c.message}
            </p>
            <span className="whitespace-nowrap font-mono text-xs leading-snug! tabular-nums text-(--hc-muted)">
              <span className="text-green-700">+{c.additions ?? 0}</span> <span className="text-red-500">-{c.deletions ?? 0}</span>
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
            </span>
            <time
              dateTime={c.committed_at}
              title={c.committed_at}
              className="whitespace-nowrap"
            >
              {exactTime(c.committed_at)}
            </time>
          </div>
        </li>
      ))}
    </ul>
  );
};
