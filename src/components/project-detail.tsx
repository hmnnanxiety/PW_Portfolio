import Image from "next/image";
import Link from "next/link";
import { Placeholder } from "@/components/placeholder";
import { categoryLabel } from "@/content/taxonomy";
import type { Project, MediaAsset } from "@/lib/project-schema";
import { youtubeVideoId } from "@/lib/youtube";
import { isPreview } from "@/lib/site";

export function ProjectHeader({ project }: { project: Project }) {
  return (
    <header className="page-intro project-visual-intro" data-motion-header>
      <Link href="/work" className="text-link mb-6">
        <span aria-hidden="true">←</span> All work
      </Link>
      <div className="project-intro-grid">
        <div className="project-intro-copy">
          <p className="eyebrow">
            Project / {project.categories.map(categoryLabel).join(" + ")}
          </p>
          <h1 className="project-heading">{project.title}</h1>
          {(project.highlights?.brief || project.summary) && (
            <p className="lead">
              {project.highlights?.brief ?? project.summary}
            </p>
          )}
          <div className="project-intro-actions">
            {project.gallery.length > 0 && (
              <a href="#selected-media-heading" className="button-link">
                See the work <span aria-hidden="true">↓</span>
              </a>
            )}
            <span className="project-status">
              {project.year ?? "Year pending"} /{" "}
              {project.status ?? "Status pending"}
            </span>
          </div>
        </div>
        <ProjectCover project={project} />
      </div>
      {project.publication === "draft" && (
        <details className="draft-panel">
          <summary>
            {project.fixture
              ? "Layout fixture — not a portfolio project"
              : "Draft candidate — facts and media pending"}
          </summary>
          <ul>
            {project.todos.map((todo) => (
              <li key={todo.field}>{todo.note}</li>
            ))}
          </ul>
        </details>
      )}
      <dl className="project-facts">
        <div>
          <dt>Year</dt>
          <dd>{project.year ?? "Pending"}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{project.role?.join(", ") ?? "Pending"}</dd>
        </div>
        <div>
          <dt>Tools / Stack</dt>
          <dd>{project.tools?.join(", ") || "Pending"}</dd>
        </div>
        <div>
          <dt>Project status</dt>
          <dd>{project.status ?? "To be confirmed"}</dd>
        </div>
      </dl>
    </header>
  );
}
export function ProjectCover({ project }: { project: Project }) {
  return (
    <div
      data-motion-media
      className="project-cover"
      style={
        project.type === "case-study" && project.cover
          ? { aspectRatio: `${project.cover.width} / ${project.cover.height}` }
          : undefined
      }
    >
      {project.cover ? (
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes="(max-width: 1440px) 92vw, 1440px"
          className="object-contain"
        />
      ) : (
        <Placeholder
          label="Project cover — pending"
          note="Space reserved for verified project media"
        />
      )}
    </div>
  );
}
export function ProjectMedia({
  media,
  project,
}: {
  media: MediaAsset;
  project: Project;
}) {
  return (
    <figure
      className="project-media-figure"
      data-motion-item
      data-motion-subtle
    >
      {media.kind === "image" ? (
        <Image
          src={media.src}
          alt={media.alt}
          width={media.width}
          height={media.height}
          sizes="(max-width: 760px) 92vw, 45vw"
          className="h-auto w-full"
        />
      ) : media.kind === "youtube" ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId(media.url)}`}
          title={`${project.title} — ${media.caption ?? "YouTube video"}`}
          className="aspect-video w-full border-0"
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <video
          controls
          preload="none"
          poster={media.poster.src}
          aria-label={media.title}
          width={media.poster.width}
          height={media.poster.height}
        >
          {/* Native controls; never autoplay. */}
          <source src={media.src} />
          {media.captionsSrc && (
            <track
              kind="captions"
              src={media.captionsSrc}
              srcLang="en"
              label="English"
              default
            />
          )}
          Your browser does not support embedded video.{" "}
          <a href={media.src}>Download video</a>.
        </video>
      )}
      {media.caption && <figcaption>{media.caption}</figcaption>}
    </figure>
  );
}
export function ProjectGallery({
  project,
  preview = isPreview,
}: {
  project: Project;
  preview?: boolean;
}) {
  if (!project.gallery.length && !preview) return null;

  return (
    <section
      className="selected-media-section"
      aria-labelledby="selected-media-heading"
    >
      <div data-motion-section className="selected-media-heading">
        <p className="eyebrow">Selected project outputs</p>
        <h2 id="selected-media-heading">See the work.</h2>
      </div>

      <div data-motion-stagger className="selected-media-grid">
        {project.gallery.length ? (
          project.gallery.map((media) => (
            <ProjectMedia
              key={media.kind === "youtube" ? media.url : media.src}
              media={media}
              project={project}
            />
          ))
        ) : (
          <>
            <Placeholder
              label="Project media — pending"
              note="Photography, screenshots, or stills"
            />
            <Placeholder
              label="Project media — pending"
              note="Additional images or video"
            />
          </>
        )}
      </div>
    </section>
  );
}
export function ShowcaseLayout({
  project,
  children,
}: {
  project: Project;
  children: React.ReactNode;
}) {
  return (
    <>
      <ProjectCover project={project} />
      <div data-motion-section className="prose py-12">
        {children}
      </div>
      <ProjectGallery project={project} />
    </>
  );
}
export function ProjectLinks({ project }: { project: Project }) {
  const links = [
    ["live", "Live project"],
    ["github", "GitHub repository"],
    ["external", "Related link"],
  ] as const;
  return (
    project.links && (
      <nav aria-label="Project links" className="flex flex-wrap gap-6 py-6">
        {links.map(([key, label]) =>
          project.links?.[key] ? (
            <a key={key} className="text-link" href={project.links[key]}>
              {label} <span aria-hidden="true">↗</span>
            </a>
          ) : null,
        )}
      </nav>
    )
  );
}
