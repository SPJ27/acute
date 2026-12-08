import { router } from "@inertiajs/react";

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
        <table className="w-full  text-left">
          <thead className="text-sm bg-(--hc-surface) text-(--hc-foreground)">
            <tr className="">
              <th className="px-5 py-3 font-medium">ID</th>
              <th className="px-5 py-3 font-medium">Ship Name</th>
              <th className="px-5 py-3 font-medium">User</th>

              {/* <th className="px-5 py-3 font-medium">Ship Description</th> */}
              <th className="px-5 py-3 font-medium">Manual Verification Status</th>
              <th className="px-5 py-3 font-medium">Automated Status</th>
            </tr>
          </thead>
          <tbody className="text-hc-foreground">
            {ships.map((ship) => (
              <tr
                key={ship.id}
                className="border-b border-(--hc-border) last:border-0 hover:bg-hc-muted/5"
              >
                <td className="px-5 py-3 gap-2">
                  {ship.id}
                </td>
                <a className="px-5 py-3 flex gap-2 no-underline" style={{ textDecoration: 'none' }} href={`/review/${ship.id}`}>
                  <img
                    src={ship.thumbnail_url}
                    alt={ship.name}
                    width={32}
                  />
                  {ship.name}
                </a>
                <td className="px-5 py-3  gap-2">
                  <div className="flex gap-2">
                  <img
                    src={ship.profile_picture}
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
                  <hc-badge
                  color={ship.manual_verification_status === 'pending' ? 'yellow' : ship.manual_verification_status === 'approved' ? 'green' :  ship.manual_verification_status === 'pending_automated' ? 'cyan' : 'red'}
                  >{ship.manual_verification_status}</hc-badge>
                </td>
                <td className="px-5 py-3">
                  <hc-badge color={ship.automated_review_status === 'pending' ? 'yellow' : ship.automated_review_status === 'approved' ? 'green' : 'red'}>{ship.automated_review_status}</hc-badge>
                </td>
              </tr>
            ))}
            {ships.length === 0 && (
              <tr>
                <td colSpan={2} className="px-5 py-8 text-center text-hc-muted">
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
