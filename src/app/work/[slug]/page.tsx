import Image from "next/image";
import { MotionLink as Link } from "@/components/route-curtain";
import { notFound } from "next/navigation";
import { WorkGallery } from "@/components/work-gallery";
import { catalogGroups } from "@/content/taxonomy";
import { projectBodies } from "@/content/projects/bodies";
import { getProjectBySlug } from "@/lib/projects";
import { siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import "@/styles/catalog.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project || project.publication !== "published")
    return {
      title: "Project not found",
      robots: { index: false, follow: false },
    };
  const metadata = pageMetadata(
    project.seo?.title ?? project.title,
    `/work/${project.slug}`,
    project.seo?.description ?? project.summary ?? project.title,
  );
  const image = project.seo?.image ?? project.cover;
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      ...(image && siteUrl
        ? {
            images: [
              {
                url: image.src,
                width: image.width,
                height: image.height,
                alt: image.alt,
              },
            ],
          }
        : {}),
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project || project.publication !== "published") notFound();
  const loadBody = projectBodies[slug];
  const Body = loadBody ? (await loadBody()).default : null;
  const groups = catalogGroups.filter((group) =>
    project.categories.some((id) => group.categories.includes(id)),
  );
  const external = project.links?.external;
  const externalLabel =
    external && /(^|\.)figma\.com$/.test(new URL(external).hostname)
      ? "Open in Figma"
      : "Related project link";
  return (
    <article className="work-detail">
      <Link className="work-back" href="/work">
        All work
      </Link>
      <header className="work-detail-heading">
        <p className="catalog-category">
          {groups.map((group) => group.label).join(" / ")}
          {project.year && <> · {project.year}</>}
        </p>
        <h1>{project.title}</h1>
        {project.summary && (
          <p className="work-description">{project.summary}</p>
        )}
        {project.role?.length && (
          <p className="work-credit">
            <strong>My role</strong> {project.role.join(" · ")}
          </p>
        )}
        {project.links && (
          <div className="work-links">
            {project.links.live && (
              <a href={project.links.live}>Open live project</a>
            )}
            {project.links.github && (
              <a href={project.links.github}>View code</a>
            )}
            {external && <a href={external}>{externalLabel}</a>}
          </div>
        )}
      </header>
      {project.cover && (
        <Image
          className="work-detail-cover"
          src={project.cover.src}
          alt={project.cover.alt}
          width={project.cover.width}
          height={project.cover.height}
          unoptimized={project.cover.src.startsWith("/portfolio-media/")}
          sizes="(max-width: 1100px) 92vw, 1100px"
        />
      )}
      <WorkGallery
        gallery={project.gallery}
        event={project.categories.includes("motion")}
      />
      {(Body || project.highlights || !!project.tools?.length) && (
        <details className="work-notes">
          <summary>Behind the project</summary>
          <div className="work-notes-body">
            {project.tools?.length ? (
              <p>
                <strong>Tools</strong> {project.tools.join(" · ")}
              </p>
            ) : null}
            {project.highlights && (
              <dl>
                {(
                  [
                    ["Brief", project.highlights.brief],
                    ["Contribution", project.highlights.contribution],
                    ["Takeaway", project.highlights.takeaway],
                  ] as const
                ).map(([label, content]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{content}</dd>
                  </div>
                ))}
              </dl>
            )}
            {Body && <Body />}
          </div>
        </details>
      )}
    </article>
  );
}
