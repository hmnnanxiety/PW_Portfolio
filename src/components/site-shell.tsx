import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { profile } from "@/content/profile";

export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link className="brand-signature" href="/" aria-label="dimeees, home">
      <span className="brand-bloom" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      dimeees<span className="brand-dot">.</span>
      {footer && <span className="sr-only"> Portfolio</span>}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="masthead">
      <div className="shell masthead-inner">
        <Brand />
        <SiteNav />
        <Link href="/contact" className="contact-pill">
          Get in touch
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="endnote">
      <div className="shell footer-inner">
        <Brand footer />
        <span>© {new Date().getFullYear()} Dimas Satria Widjatmiko</span>
        <nav aria-label="Social links">
          {profile.github && <a href={profile.github}>GitHub</a>}
          {profile.linkedin && <a href={profile.linkedin}>LinkedIn</a>}
        </nav>
      </div>
    </footer>
  );
}
