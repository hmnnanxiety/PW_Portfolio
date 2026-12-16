import { ProjectCatalog } from "@/components/project-catalog";
import Image from "next/image";
import { coverPreview } from "@/lib/cover-preview";
import { getPublishedProjects } from "@/lib/projects";
import { parseWorkFilter } from "@/lib/project-repository";
import { pageMetadata } from "@/lib/metadata";
import { canIndex } from "@/lib/site";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ category?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props) {
  const { category } = await searchParams;
  return {
    ...pageMetadata("Work", "/work"),
    ...(category ? { robots: { index: false, follow: canIndex } } : {}),
  };
}

export default async function WorkPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const { filter, invalid } = parseWorkFilter(category);
  const projects = getPublishedProjects().sort(
    (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
  );
  return (
    <div className="archive-page">
      <header className="archive-heading">
        <h1>
          Work<span>.</span>
        </h1>
        <div className="archive-frames" aria-hidden="true">
          {projects
            .filter((item) => item.cover)
            .slice(0, 3)
            .map(
              ({ slug, cover }) =>
                cover && (
                  <Image
                    key={slug}
                    src={coverPreview(cover.src)}
                    width={88}
                    height={64}
                    sizes="88px"
                    alt=""
                    unoptimized={cover.src.startsWith("/portfolio-media/")}
                  />
                ),
            )}
        </div>
      </header>
      {invalid && (
        <p role="status">That category is unavailable. Showing all work.</p>
      )}
      <ProjectCatalog projects={projects} initialFilter={filter.id} />
    </div>
  );
}
