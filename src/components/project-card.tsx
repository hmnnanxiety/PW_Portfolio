import Image from "next/image";
import Link from "next/link";
import { Placeholder } from "@/components/placeholder";
import { categoryLabel } from "@/content/taxonomy";
import type { Project } from "@/lib/project-schema";

export function ProjectCard({
  project,
  wide = false,
  headingLevel = 3,
}: {
  project: Project;
  wide?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="project-card">
      <Link
        href={`/work/${project.slug}`}
        data-comment={
          project.categories.includes("motion")
            ? "pixels, motion, and a few deadlines"
            : project.categories.includes("software") ||
                project.categories.includes("ai-ml")
              ? "a little curiosity turned into a project"
              : "there’s a story behind this one"
        }
      >
        <div className="project-media">
          {project.cover ? (
            <Image
              src={project.cover.src}
              alt={project.cover.alt}
              fill
              sizes={
                wide
                  ? "(max-width: 760px) 100vw, 90vw"
                  : "(max-width: 760px) 100vw, 45vw"
              }
              className="object-cover"
            />
          ) : (
            <Placeholder
              label="Project cover — pending"
              note={
                project.fixture
                  ? "Layout preview; no project media supplied"
                  : `${project.title} / media to be supplied`
              }
            />
          )}
          <span className="project-media-cta" aria-hidden="true">
            Explore project <span>↗</span>
          </span>
        </div>
        <div className="project-card-copy">
          <div className="project-card-topline">
            <div className="project-card-categories">
              {project.categories.length ? (
                project.categories.map((category) => (
                  <span className="project-category" key={category}>
                    {categoryLabel(category)}
                  </span>
                ))
              ) : (
                <span className="project-category">Category pending</span>
              )}
            </div>

            <span className="project-year">
              {project.year ?? "Year pending"}
            </span>
          </div>

          <Heading className="project-title">
            <span>{project.title}</span>

            <span className="project-arrow" aria-hidden="true">
              ↗
            </span>
          </Heading>

          <p className="project-card-role">
            {project.role
              ? `My role: ${project.role[0]}${project.role.includes("Editing") ? " · Editing" : ""}`
              : "Contribution details pending"}
          </p>

          <p className="project-card-note">
            {project.fixture
              ? "Layout fixture — not a portfolio project"
              : (project.highlights?.brief ??
                project.summary ??
                "Project details are being prepared.")}
          </p>
          <div className="project-card-bottom">
            <span>{project.tags.slice(0, 2).join(" / ")}</span>
            {project.publication === "draft" && (
              <span className="project-draft-label">
                {project.fixture ? "Fixture" : "Draft"}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
