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
    </>
  );
};

export default Index;
