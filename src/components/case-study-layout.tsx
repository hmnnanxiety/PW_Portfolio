import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { ProjectCover, ProjectMedia } from "@/components/project-detail";
import { caseStudySections } from "@/content/projects/sections";
import type { Project, MediaAsset } from "@/lib/project-schema";
import { Placeholder } from "@/components/placeholder";
import { isPreview } from "@/lib/site";

type Section = { id: string; title: ReactNode; content: ReactNode[] };

// The compiled MDX body supplies top-level nodes, preserving the original prose,
// inline formatting, lists and custom components inside each h2 boundary.
function splitSections(children: ReactNode) {
  const sections: Section[] = [];
  const preamble: ReactNode[] = [];
  const flatten = (nodes: ReactNode): ReactNode[] =>
    Children.toArray(nodes).flatMap((node) =>
      isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment
        ? flatten(node.props.children)
        : [node],
    );
  flatten(children).forEach((child) => {
    if (
      isValidElement<{ children?: ReactNode; id?: string }>(child) &&
      child.type === "h2"
    ) {
      const title = child.props.children;
      const text = Children.toArray(title)
        .filter((node) => typeof node === "string")
        .join("");
      const id =
        child.props.id ??
        caseStudySections.find(([, label]) => label === text)?.[0] ??
        text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      sections.push({ id, title, content: [] });
    } else if (sections.length) {
      sections[sections.length - 1].content.push(child);
    } else {
      preamble.push(child);
    }
  });
  return { sections, preamble };
}

export function CaseStudyLayout({
  project,
  children,
  preview = isPreview,
}: {
  project: Project;
  children: ReactNode;
  preview?: boolean;
}) {
  const { sections, preamble } = splitSections(children);
  if (project.categories.includes("motion")) {
    return (
      <MultimediaLayout
        project={project}
        sections={sections}
        preamble={preamble}
        preview={preview}
      />
    );
  }
  const used = new Set<string>();
  const take = (...ids: string[]) =>
    ids.flatMap((id) => {
      const section = sections.find((entry) => entry.id === id);
      if (!section) return [];
      used.add(id);
      return [section];
    });
  const overview = take("overview", "context");
  const role = take("role", "contribution");
  const processCopy = take("process", "tools");
  const challenges = take("challenges", "implementation");
  const resultCopy = take("result");
  const reflection = take("reflection");
  const extra = sections.filter((section) => !used.has(section.id));
  const orderedSections = [
    ...overview,
    ...role,
    ...processCopy,
    ...challenges,
    ...resultCopy,
    ...extra,
    ...reflection,
  ];

  // Reserve the first video, then consume remaining media in gallery order.
  const featuredIndex = project.gallery.findIndex(
    (media) => media.kind !== "image",
  );
  const featured = project.gallery[featuredIndex];
  const remaining = project.gallery.filter(
    (_, index) => index !== featuredIndex,
  );
  const early = remaining.splice(0, 2);
  const process = remaining.shift();
  const result = remaining.shift();
  const renderSection = (section: Section) => (
    <section
      key={section.id}
      data-motion-section
      className={`case-section case-section--${section.id}`}
      aria-labelledby={section.id}
    >
      <h2 id={section.id}>{section.title}</h2>
      <div className="case-copy prose">{section.content}</div>
    </section>
  );
  const mediaBlock = (items: MediaAsset[], className: string) =>
    items.length ? (
      <div data-motion-stagger className={`case-media ${className}`}>
        {items.map((media, index) => (
          <ProjectMedia key={index} media={media} project={project} />
        ))}
      </div>
    ) : null;
  const pair = (items: Section[], className = "") =>
    items.length ? (
      <div className={`case-pair ${className}`}>{items.map(renderSection)}</div>
    ) : null;
  return (
    <>
      <ProjectCover project={project} />
      <div className="case-editorial">
        <nav className="case-toc" aria-label="Case study contents">
          <p className="eyebrow">On this page</p>
          <ol>
            {orderedSections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
            {remaining.length > 0 && (
              <li>
                <a href="#more-project-media">More from the project</a>
              </li>
            )}
          </ol>
        </nav>
        <div className="case-story">
          <div className="prose">{preamble}</div>
          {pair(overview, "case-overview")}
          {mediaBlock(early, "case-media--early")}
          {pair(role)}
          {featured && mediaBlock([featured], "case-media--featured")}
          {processCopy.length > 0 ? (
            <div
              className={`case-process ${process ? "case-process--with-media" : ""}`}
            >
              <div className="case-process-copy">
                {processCopy.map(renderSection)}
              </div>
              {process && mediaBlock([process], "case-media--process")}
            </div>
          ) : (
            process && mediaBlock([process], "")
          )}
          {pair(challenges)}
          {resultCopy.map(renderSection)}
          {result && mediaBlock([result], "case-media--result")}
          {extra.map(renderSection)}
          {reflection.map(renderSection)}
          {remaining.length > 0 && (
            <section className="case-more" aria-labelledby="more-project-media">
              <h2 id="more-project-media">More from the project</h2>
              {mediaBlock(remaining, "case-media--remaining")}
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function MultimediaLayout({
  project,
  sections,
  preamble,
  preview,
}: {
  project: Project;
  sections: Section[];
  preamble: ReactNode;
  preview: boolean;
}) {
  // Accept both the compact headings and existing narratives without new fields.
  const groups = [
    {
      id: "overview",
      title: "Overview",
      sources: ["overview", "context"],
    },
    {
      id: "role",
      title: "My Role & Contribution",
      sources: ["role", "my-role-contribution", "contribution"],
    },
    {
      id: "process",
      title: "Process",
      sources: ["process", "implementation"],
    },
    {
      id: "challenges",
      title: "Challenge",
      sources: ["challenges", "challenge"],
    },
    {
      id: "reflection",
      title: "Reflection",
      sources: ["result", "reflection"],
    },
    {
      id: "selected-media",
      title: "Selected Media",
      sources: ["selected-media"],
    },
  ];
  const showMedia = project.gallery.length > 0 || preview;
  const knownIds = new Set([
    ...groups.flatMap((group) => group.sources),
    "tools",
  ]);
  // Preserve any additional authored sections as supporting process content.
  const extra = sections.filter((section) => !knownIds.has(section.id));
  const visibleGroups = groups.filter(
    (group) => group.id !== "selected-media" || showMedia,
  );
  return (
    <>
      <ProjectCover project={project} />
      <div className="case-editorial case-multimedia">
        <nav className="case-toc" aria-label="Case study contents">
          <p className="eyebrow">On this page</p>
          <ol>
            {visibleGroups.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="case-story">
          <div className="prose">{preamble}</div>
          {visibleGroups.map(({ id, title, sources }) => (
            <section
              key={id}
              className={`case-section case-section--${id}`}
              aria-labelledby={id}
              data-motion-section={id === "selected-media" ? undefined : ""}
            >
              <h2
                id={id}
                data-motion-section={id === "selected-media" ? "" : undefined}
              >
                {title}
              </h2>
              <div className="case-copy prose">
                {sources.flatMap((source) =>
                  sections
                    .filter((section) => section.id === source)
                    .map((section) => (
                      <div key={source}>{section.content}</div>
                    )),
                )}
                {id === "process" &&
                  extra.map((section) => (
                    <div key={section.id}>
                      <h3 id={section.id}>{section.title}</h3>
                      {section.content}
                    </div>
                  ))}
              </div>
              {id === "selected-media" && (
                <div data-motion-stagger className="selected-media-grid">
                  {project.gallery.length ? (
                    project.gallery.map((media, index) => (
                      <ProjectMedia
                        key={
                          media.kind === "youtube"
                            ? media.url
                            : `${media.src}-${index}`
                        }
                        media={media}
                        project={project}
                      />
                    ))
                  ) : (
                    <>
                      <Placeholder
                        label="Project media — pending"
                        note="Images or motion stills"
                      />
                      <Placeholder
                        label="Project media — pending"
                        note="Film, recap, or animation"
                      />
                    </>
                  )}
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
