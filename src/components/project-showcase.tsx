import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { ProjectGallery } from "@/components/project-detail";
import { caseStudySections } from "@/content/projects/sections";
import type { Project } from "@/lib/project-schema";

/** Keep authored narratives intact, but let visitors choose how deeply to read. */
export function ProjectShowcase({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) {
  const sections: { id: string; title: ReactNode; content: ReactNode[] }[] = [];
  const preamble: ReactNode[] = [];
  const flatten = (nodes: ReactNode): ReactNode[] =>
    Children.toArray(nodes).flatMap((node) =>
      isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment
        ? flatten(node.props.children)
        : [node],
    );
  flatten(children).forEach((node) => {
    if (
      isValidElement<{ children?: ReactNode; id?: string }>(node) &&
      node.type === "h2"
    ) {
      const title = node.props.children;
      const label = Children.toArray(title)
        .filter((value) => typeof value === "string")
        .join("");
      const id =
        node.props.id ??
        (
          {
            "My Role & Contribution": "role",
            Challenge: "challenges",
          } as Record<string, string>
        )[label] ??
        caseStudySections.find(([, value]) => value === label)?.[0] ??
        label
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      sections.push({ id, title, content: [] });
    } else if (sections.length)
      sections[sections.length - 1].content.push(node);
    else preamble.push(node);
  });
  return (
    <div className="project-showcase">
      {project.highlights && (
        <section
          className="project-snapshot"
          aria-label="Project at a glance"
          data-motion-section
        >
          {(
            [
              ["01 / The brief", "brief"],
              ["02 / My contribution", "contribution"],
              ["03 / What I developed", "takeaway"],
            ] as const
          ).map(([title, key]) => (
            <div key={key}>
              <h2 className="eyebrow">{title}</h2>
              <p>{project.highlights![key]}</p>
            </div>
          ))}
        </section>
      )}
      <ProjectGallery project={project} />
      {(sections.length > 0 || preamble.length > 0) && (
        <section
          className="project-deep-dive"
          aria-labelledby="deep-dive-heading"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">Behind the work</p>
              <h2 id="deep-dive-heading">Want the details?</h2>
            </div>
            <p className="copy">Explore my process, decisions, and lessons.</p>
          </div>
          {preamble.length > 0 && <div className="prose">{preamble}</div>}
          <div className="project-story-sections">
            {sections.map((section, index) => (
              <details
                key={section.id}
                id={section.id}
                className="project-story-section"
              >
                <summary>
                  <span className="story-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{section.title}</h3>
                  <span className="story-toggle" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="prose">{section.content}</div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
