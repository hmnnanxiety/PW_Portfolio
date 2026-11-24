import Image from "next/image";
import Link from "next/link";
import { catalogGroups } from "@/content/taxonomy";
import { profile } from "@/content/profile";
import { ClipPlayer } from "@/components/work-gallery";
import { CopyEmailButton } from "@/components/copy-email-button";
import { youtubeVideoId } from "@/lib/youtube";
import type { Project } from "@/lib/project-schema";

const descriptions: Record<string, string> = {
  engineering:
    "I build websites and interfaces, from travel guides to tools that bring public data into the browser.",
  "data-science":
    "I work with public datasets and write Python pipelines that make dashboard data easier to find and reuse.",
  "ui-ux":
    "I use Figma to work through layouts, prototype interactions, and design components for the web.",
  "motion-media":
    "I edit event films and create the motion graphics, visual effects, and animated characters that go into them.",
};

export function HomeSkills({ projects }: { projects: Project[] }) {
  return (
    <section
      id="skills"
      tabIndex={-1}
      className="shell practice-section"
      aria-labelledby="skills-title"
    >
      <h2 className="section-title" id="skills-title">
        What I do<span>.</span>
      </h2>
      <div className="practice-list">
        {catalogGroups.map((group, index) => {
          const examples = projects.filter((project) =>
            project.categories.some((category) =>
              group.categories.includes(category),
            ),
          );
          return (
            <details className="practice" key={group.id} open={index === 0}>
              <summary>
                {group.label}
                <span aria-hidden="true" className="practice-toggle" />
              </summary>
              <div className="practice-content">
                <p>{descriptions[group.id]}</p>
                {examples.length > 0 && (
                  <ul
                    className="practice-examples"
                    aria-label={group.label + " projects"}
                  >
                    {examples.slice(0, 2).map((project) => (
                      <li key={project.slug}>
                        <Link href={`/work/${project.slug}`}>
                          {project.cover && (
                            <Image
                              src={project.cover.src}
                              width={54}
                              height={36}
                              alt=""
                              sizes="54px"
                              unoptimized={project.cover.src.startsWith(
                                "/portfolio-media/",
                              )}
                            />
                          )}
                          {project.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}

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
    <section className="shell motion-feature" aria-labelledby="motion-title">
      <div className="motion-feature-copy">
        <h2 className="section-title" id="motion-title">
          In motion<span>.</span>
        </h2>
        <h3>{project.title}</h3>
        <p>{label}</p>
        <Link
          className="home-text-link"
          href={`/work/${project.slug}#work-media-title`}
        >
          Explore the project gallery
        </Link>
      </div>
      <div className="motion-screen">
        {clip.kind === "youtube" ? (
          <ClipPlayer
            id={youtubeVideoId(clip.url)!}
            title={label}
            poster={project.cover?.src}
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
        <h2 id="contact-title">Have a project in mind?</h2>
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
