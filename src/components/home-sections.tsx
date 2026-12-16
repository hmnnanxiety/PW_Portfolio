import Image from "next/image";
import { coverPreview } from "@/lib/cover-preview";
import { MotionLink as Link } from "@/components/route-curtain";
import { profile } from "@/content/profile";
import { ClipPlayer } from "@/components/work-gallery";
import { CopyEmailButton } from "@/components/copy-email-button";
import { youtubeVideoId } from "@/lib/youtube";
import type { Project } from "@/lib/project-schema";

export function MotionSpotlight({ projects }: { projects: Project[] }) {
  const project = projects.find(
    (item) =>
      item.categories.includes("motion") &&
      item.gallery.some((m) => m.kind !== "image"),
  );
  const clip = project?.gallery.find((m) => m.kind !== "image");
  if (!project || !clip) return null;
  const label =
    clip.caption || (clip.kind === "video" ? clip.title : project.title);
  return (
    <section className="edition-monitor" aria-labelledby="motion-title">
      <div className="monitor-bar">
        <span>Event film</span>
        <span>{project.year}</span>
      </div>
      <div className="motion-screen">
        {clip.kind === "youtube" ? (
          <ClipPlayer
            id={youtubeVideoId(clip.url)!}
            title={label}
            poster={project.cover ? coverPreview(project.cover.src) : undefined}
          />
        ) : (
          <video
            controls
            playsInline
            preload="none"
            poster={clip.poster.src}
            src={clip.src}
            aria-label={label}
          >
            {clip.captionsSrc && (
              <track kind="captions" src={clip.captionsSrc} default />
            )}
          </video>
        )}
      </div>
      <div className="monitor-caption">
        <h2 id="motion-title">{project.title}</h2>
        <Link href={`/work/${project.slug}#work-media-title`}>
          Film gallery <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}

export function HomeAbout() {
  return (
    <section
      id="about"
      tabIndex={-1}
      className="shell home-about"
      aria-labelledby="about-title"
    >
      <div className="about-print" aria-hidden="true">
        <Image
          src="/mascot/expressions/dimeees-expression-happy.png"
          width={320}
          height={320}
          sizes="(max-width: 650px) 135px, 240px"
          alt=""
        />
      </div>
      <div className="home-about-copy">
        <h2 className="section-title" id="about-title">
          About me<span>.</span>
        </h2>
        <p>
          I’m Dimas, a software engineering student at Universitas Gadjah Mada
          in Yogyakarta. I’ve written code for an underwater robot and helped
          lead an editing team for student orientation.
        </p>
        <Link href="/about" className="home-text-link">
          More about me
        </Link>
      </div>
    </section>
  );
}

export function HomeContact() {
  return (
    <section
      id="contact"
      tabIndex={-1}
      className="shell invitation home-contact"
      aria-labelledby="contact-title"
    >
      <div>
        <h2 id="contact-title">What are you working on?</h2>
        {profile.email && (
          <div className="home-email">
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <CopyEmailButton email={profile.email} />
          </div>
        )}
      </div>
      <Link className="ink-button" href="/contact">
        Contact details
      </Link>
    </section>
  );
}
