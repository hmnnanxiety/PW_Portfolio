import Image from "next/image";
import { MotionLink as Link } from "@/components/route-curtain";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("About", "/about");

export default function AboutPage() {
  return (
    <article className="shell personal-page">
      <div className="personal-copy">
        <p className="section-label">About me</p>
        <h1>
          Dimas Satria
          <br />
          <em>Widjatmiko.</em>
        </h1>
        <p className="personal-lead">
          I’m a software engineering student at Universitas Gadjah Mada in
          Yogyakarta.
        </p>
        <p>
          I like working where code and visuals meet. I’ve programmed for the
          ORCA underwater robot and explored frontend development and AI
          integration through a retrieval-based chatbot.
        </p>
        <p>
          Outside software, I design interfaces in Figma and work on event
          media. For PIONIR PERMADANI, I helped coordinate the editing team and
          worked on motion graphics, VFX, and video.
        </p>
        <Link href="/work" className="ink-button">
          Explore my work
        </Link>
      </div>
      <div className="portrait-tile">
        <Image
          src="/brand/hero/dimeees-hero-head-flat.png"
          width={460}
          height={460}
          alt="Illustrated dimeees mascot"
          priority
        />
      </div>
    </article>
  );
}
