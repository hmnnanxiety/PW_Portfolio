import { profile } from "@/content/profile";
import { FallingText } from "./reactbits/FallingText";
import "@/styles/editorial-aura-footer.css";

const links = [
  [profile.email, "mailto:" + profile.email],
  ["Work ↗", "/work"],
  ["About", "/about"],
  ["Contact", "/contact"],
  ["GitHub", profile.github],
  ["Instagram", profile.instagram],
  ["LinkedIn", profile.linkedin],
] as const;
const tokens = [
  "Let's collaborate",
  "Creative Engineering",
  "Motion & 3D",
  "UI/UX & Design",
  "Full-Stack",
  "Available 2026",
];

export function EditorialAuraFooter() {
  return (
    <>
      {/* A flow anchor stays at the sheet edge even while the footer is pinned. */}
      <div id="contact" className="curtain-anchor" tabIndex={-1} />
      <footer
        className="aura-footer"
        tabIndex={-1}
        aria-label="Studio contact and links"
      >
        <div className="aura-status">
          <span>Available for freelance &amp; collaborations</span>
          {profile.email && (
            <a href={"mailto:" + profile.email}>{profile.email}</a>
          )}
        </div>
        <FallingText trigger="scroll">
          <h2>
            <span data-piece className="fall-word">
              Reach
            </span>{" "}
            <span data-piece className="fall-word">
              out!
            </span>
          </h2>
          <nav aria-label="Contact and navigation">
            {links.map(
              ([label, url]) =>
                label &&
                url && (
                  <a data-piece key={label} href={url} draggable={false}>
                    {label}
                  </a>
                ),
            )}
          </nav>
          <div className="studio-tokens">
            {tokens.map((t) => (
              <span data-piece key={t}>
                {t}
              </span>
            ))}
          </div>
        </FallingText>
        <small>© 2026 dimeees. All rights reserved.</small>
      </footer>
    </>
  );
}
