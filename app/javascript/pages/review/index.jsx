import { router } from "@inertiajs/react";

const parseDate = (value) => {
  if (!value) return null;
  const iso = String(value)
    .trim()
    .replace(" ", "T")
    .replace(/\s+/g, "")
    .replace(/(\.\d{3})\d+/, "$1")
    .replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const date = new Date(iso);
  return isNaN(date) ? null : date;
};

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const timeAgo = (date) => {
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const units = [
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(seconds) >= secs) {
      return rtf.format(Math.trunc(seconds / secs), unit);
    }
  }
  return "just now";
};

const manualColor = (status) => {
  switch (status) {
    case "pending":
      return "yellow";
    case "approved":
      return "green";
    case "pending_automated":
      return "cyan";
    default:
      return "red";
  }
};

const automatedColor = (status) => {
  switch (status) {
    case "pending":
      return "yellow";
    case "approved":
      return "green";
    default:
      return "red";
  }
};

const Index = ({ ships, user: { display_name, profile_picture } }) => {
  return (
    <>
      <hc-nav sticky logo-alt="Acute" logo-href="/">
        <hc-input
          name="club"
          className="absolute left-1/2 -translate-x-1/2 w-128"
          placeholder="Search ships..."

        ></hc-input>
        <hc-nav-menu label={display_name} align="end">
          <a
            className="block py-1"
            // href="/logout"
          >
            Sign out
          </a>
        </hc-nav-menu>

        <img
          slot="end"
          src={profile_picture}
          alt={display_name}
          width={32}
          height={32}
          className="rounded-full"
        />
      </hc-nav>

      <div className="mx-auto border border-(--hc-border) mt-8 w-full max-w-7xl overflow-hidden rounded-lg bg-hc-surface shadow-raised">
        <table className="w-full text-left">
          <thead className="text-sm bg-(--hc-surface) text-(--hc-foreground)">
            <tr>
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-5 py-3 font-medium">Ship Name</th>
              <th className="px-5 py-3 font-medium">User</th>
              {/* <th className="px-5 py-3 font-medium">Ship Description</th> */}
              <th className="px-5 py-3 font-medium">Manual Verification Status</th>
              <th className="px-5 py-3 font-medium">Automated Status</th>
              <th className="px-5 py-3 font-medium">Submitted</th>
            </tr>
          </thead>
          <tbody className="text-hc-foreground">
            {ships.map((ship) => {
              const created = parseDate(ship.created_at);
              return (
                <tr
                  key={ship.id}
                  className="border-b border-(--hc-border) last:border-0 hover:bg-hc-muted/5"
                >
                  <td className="px-5 py-3">{ship.id}</td>

                  <td className="px-5 py-3">
                    <a
                      className="flex items-center gap-2 no-underline"
                      href={`/review/${ship.id}`}
                    >
                      <img
                        src={ship.thumbnail_url}
                        alt={ship.name}
                        width={32}
                      />
                      {ship.name}
                    </a>
                  </td>

                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={ship.profile_picture}
                        alt={ship.display_name}
                        height={30}
                        width={30}
                        className="rounded-full"
                      />
                      {ship.display_name}
                    </div>
                  </td>

                  {/* <td className="px-5 py-3 text-[#81818a]">
                    {ship.description.substring(0, 30)}...
                  </td> */}

                  <td className="px-5 py-3">
                    <hc-badge color={manualColor(ship.manual_verification_status)}>
                      {ship.manual_verification_status}
                    </hc-badge>
                  </td>

                  <td className="px-5 py-3">
                    <hc-badge color={automatedColor(ship.automated_review_status)}>
                      {ship.automated_review_status}
                    </hc-badge>
                  </td>

                  <td className="px-5 py-3 text-sm">
                    {created ? (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[15px] text-(--hc-foreground)">{timeAgo(created)}</span>
                        <span className="text-[11px] text-neutral-500">{created.toLocaleString()}</span>
                      </div>
                    ) : (
                      "N/A"
                    )}
                  </td>
                </tr>
              );
            })}

            {ships.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-hc-muted">
                  No ships yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default Index;