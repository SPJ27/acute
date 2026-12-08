import React from "react";

const reveal = (i) => ({ "--i": i });

const buttonClass =
  "bg-(--hc-surface) text-(--hc-foreground) border border-(--hc-border) flex-1 py-1.5 px-3 flex gap-1.5 items-center justify-center rounded-md text-sm no-underline " +
  "transition-[background-color,transform] duration-(--hc-duration-base) ease-(--hc-ease-out) " +
  "hover:bg-(--hc-surface-hover) motion-safe:active:translate-y-0";

const Show = ({ ship, user }) => {
  return (
    <div className="mx-auto flex w-full gap-8 px-4 py-8">
      <hc-section className="flex-1">
        <div className="flex flex-col gap-4">
          <hc-kicker className="hc-reveal" style={reveal(0)}>Reviewing</hc-kicker>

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

            <p className="hc-reveal text-sm text-(--hc-muted) flex items-center gap-2" style={reveal(3)}>
              <img
                src={ship.profile_picture}
                alt={ship.display_name}
                className="w-5 h-5 rounded-full"
              />
              {ship.display_name}
            </p>

            <p className="hc-reveal text-base text-(--hc-muted)" style={reveal(4)}>
              {ship.description}
            </p>

            <div className="hc-reveal flex gap-2 w-full" style={reveal(5)}>
              <a className={buttonClass} style={{ textDecoration: "none" }}
                 href={ship.github_url} target="_blank" rel="noopener noreferrer">
                <hc-icon glyph="github" size={20}></hc-icon>
                GitHub
              </a>
              <a className={buttonClass} style={{ textDecoration: "none" }}
                 href={ship.demo_url} target="_blank" rel="noopener noreferrer">
                <hc-icon glyph="external" size={20}></hc-icon>
                Demo
              </a>
            </div>

            <hr className="hc-reveal my-2" style={reveal(6)} />

            <div className="hc-reveal flex flex-col gap-1.5" style={reveal(7)}>
              <hc-heading level="5">AI Declaration</hc-heading>
              <p className="text-sm text-(--hc-muted)">{ship.ai_declaration}</p>
            </div>
          </div>
        </div>
      </hc-section>

      <hc-section className="flex-1 bg-amber-50">
        hello
      </hc-section>
    </div>
  );
};

export default Show;