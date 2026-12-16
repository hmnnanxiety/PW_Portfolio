import { MotionLink as Link } from "@/components/route-curtain";
export default function NotFound() {
  return (
    <section className="shell contact-sheet">
      <p className="section-label">404</p>
      <h1>
        Page <em>not found.</em>
      </h1>
      <Link href="/work" className="ink-button">
        Browse work
      </Link>
    </section>
  );
}
