import { MotionLink as Link } from "@/components/route-curtain";
import { SiteNav } from "@/components/site-nav";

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
  return <SiteNav brand={<Brand />} />;
}
