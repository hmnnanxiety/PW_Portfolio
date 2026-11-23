import { profile } from "@/content/profile";
import { CopyEmailButton } from "@/components/copy-email-button";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Contact", "/contact");
export default function ContactPage() {
  return (
    <section className="shell contact-sheet">
      <p className="section-label">Contact</p>
      <h1>
        Get in <em>touch.</em>
      </h1>
      <p className="personal-lead">
        For software projects, event collaborations, or a quick hello.
      </p>
      {profile.email && (
        <div className="contact-address">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <CopyEmailButton email={profile.email} />
        </div>
      )}
      <div className="social-rows">
        {[
          ["GitHub", profile.github],
          ["LinkedIn", profile.linkedin],
          ["Instagram", profile.instagram],
        ].map(
          ([label, url]) =>
            url && (
              <a key={label} href={url}>
                {label}
                <span aria-hidden="true">↗</span>
              </a>
            ),
        )}
      </div>
    </section>
  );
}
