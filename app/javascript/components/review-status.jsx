const STATUSES = {
  approved: { label: "Approved", dot: "bg-(--hc-green)" },
  changes_requested: { label: "Changes requested", dot: "bg-(--hc-yellow)" },
  rejected: { label: "Rejected", dot: "bg-(--hc-red)" },
};
const exactTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};



const ReviewStatus = ({ status, reviewer, reviewedAt }) => {
  const { label, dot } = STATUSES[status] ?? {
    label: status?.replaceAll("_", " "),
    dot: "bg-(--hc-muted)",
  };
  const reveal = (i) => ({ "--i": i });

  return (
    <div
      className="hc-reveal flex flex-col gap-1 rounded-md border border-(--hc-border) bg-(--hc-surface) px-3 py-2.5"
      style={reveal(3)}
    >
      <div className="flex items-center gap-2 text-sm font-medium">
        <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot}`} />
        {label}
      </div>
      <span className="m-0 text-xs text-(--hc-muted)">
        by <span className="text-(--hc-foreground)">{reviewer || "Unknown"}</span>
        {reviewedAt && (
          <>
            {" · "}
            <time dateTime={reviewedAt}>{exactTime(reviewedAt)}</time>
          </>
        )}
      </span>
    </div>
  );
};

export default ReviewStatus;