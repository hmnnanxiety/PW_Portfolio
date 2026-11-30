import Image from "next/image";
import { MotionLink as Link } from "@/components/route-curtain";
import { ProjectCatalog } from "@/components/project-catalog";
import { getPublishedProjects } from "@/lib/projects";
import { HomeContact, MotionSpotlight } from "@/components/home-sections";
import { ScrollIntroduction } from "@/components/scroll-introduction";
import { coverPreview } from "@/lib/cover-preview";
import { HomeServices } from "@/components/home-services";
import "@/styles/home-sections.css";
import "@/styles/motion-edition.css";

export const dynamic = "force-dynamic";

export default function Home() {
  const published = getPublishedProjects().sort(
    (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
  );
  const projects = published.filter((project) => project.featured);
  const engineering = projects.find(
    (p) => p.cover && p.categories.includes("software"),
  );
  return (
    <>
      <section
        className="portfolio-hero edition-hero shell"
        aria-labelledby="intro-title"
      >
        <div className="edition-intro">
          <p className="intro-name">
            <span className="intro-avatar">
              <Image
                src="/brand/hero/dimeees-hero-head-flat.png"
                width={32}
                height={32}
                alt=""
              />
            </span>
            Dimas Satria Widjatmiko
          </p>
          <h1 id="intro-title">
            <span>I build for the web.</span>
            <em>I edit for the stage.</em>
          </h1>
          <div className="edition-stills" aria-hidden="true">
            {projects
              .filter(
                (project) =>
                  project.cover &&
                  !project.cover.src.startsWith("/portfolio-media/"),
              )
              .slice(0, 3)
              .map(
                ({ slug, cover }) =>
                  cover && (
                    <Image
                      key={slug}
                      src={cover.src}
                      width={112}
                      height={76}
                      sizes="112px"
                      alt=""
                    />
                  ),
              )}
          </div>
          <div className="edition-byline">
            <span>Software engineering student at UGM</span>
            <Link href="/work">
              Explore the work <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
      <ScrollIntroduction />
      <section
        tabIndex={-1}
        id="selected-work"
        className="shell work-section"
        aria-labelledby="selected-title"
      >
        <div className="work-title">
          <h2 id="selected-title">
            Featured works<span>.</span>
          </h2>
          <a href="#services">What I do ↓</a>
        </div>
        <div className="featured-pair">
          {engineering?.cover && (
            <Link
              className="featured-engineering"
              href={`/work/${engineering.slug}`}
            >
              <Image
                src={coverPreview(engineering.cover.src)}
                unoptimized={engineering.cover.src.startsWith(
                  "/portfolio-media/",
                )}
                width={engineering.cover.width}
                height={engineering.cover.height}
                sizes="(max-width: 760px) 90vw, 48vw"
                alt={engineering.cover.alt}
              />
              <span>Software engineering</span>
              <h3>{engineering.title} ↗</h3>
            </Link>
          )}
          <MotionSpotlight projects={published} />
        </div>
      </section>
      <HomeServices projects={published} />
      <section
        className="shell work-section parallax-catalog"
        id="catalog"
        aria-labelledby="catalog-heading"
      >
        <div className="work-title">
          <h2 id="catalog-heading">
            Project catalog<span>.</span>
          </h2>
          <Link href="/work">View all work</Link>
        </div>
        <ProjectCatalog projects={projects} compact />
      </section>
      <HomeContact />
    </>
  );
}
