import { ProjectCatalog } from "@/components/project-catalog";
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
      </header>
      {invalid && (
        <p role="status">That category is unavailable. Showing all work.</p>
      )}
      <ProjectCatalog projects={projects} initialFilter={filter.id} />
    </div>
  );
}
