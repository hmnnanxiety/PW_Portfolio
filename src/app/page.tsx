import Image from "next/image";
import Link from "next/link";
import { ProjectCatalog } from "@/components/project-catalog";
import { catalogGroups } from "@/content/taxonomy";
import { getPublishedProjects } from "@/lib/projects";
import {
  HomeAbout,
  HomeContact,
  MotionSpotlight,
} from "@/components/home-sections";
import { LogoStrip } from "@/components/logo-strip";
import { HomeServices } from "@/components/home-services";
import "@/styles/home-sections.css";

export const dynamic = "force-dynamic";

const disciplines = [
  {
    style: "engineering",
    label: "Software engineering",
    filter: "engineering",
  },
  { style: "design", label: "Interface design", filter: "ui-ux" },
  { style: "motion", label: "Event motion", filter: "motion-media" },
] as const;

export default function Home() {
  const published = getPublishedProjects().sort(
    (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
  );
  const projects = published.filter((project) => project.featured);
  const used = new Set<string>();
  const prints = disciplines.flatMap((discipline) => {
    const group = catalogGroups.find((group) => group.id === discipline.filter);
    const project = projects.find(
      (item) =>
        item.cover &&
        !used.has(item.slug) &&
        item.categories.some((id) => group?.categories.includes(id)),
    );
    if (!project?.cover) return [];
    used.add(project.slug);
    return [{ ...discipline, project, cover: project.cover }];
  });
  return (
    <>
      <section className="portfolio-hero" aria-labelledby="intro-title">
        <div className="intro-copy">
          <p className="intro-name">
            <span className="intro-avatar">
              <Image
                src="/brand/hero/dimeees-hero-head-flat.png"
                width={32}
                height={32}
                alt=""
              />
            </span>
            Hi, I’m Dimas Satria Widjatmiko.
          </p>
          <h1 id="intro-title">
            Software engineering,
            <br />
            <em>with a creative side.</em>
          </h1>
          <p className="intro-summary">
            I’m a software engineering student at UGM. I build web apps,
            <br className="wide-break" /> work with data, and make motion
            graphics for live events.
          </p>
          <a className="ink-button" href="#selected-work">
            Explore my work <span aria-hidden="true">↓</span>
          </a>
        </div>
        {prints.length > 0 && (
          <div
            className="print-stage"
            data-count={prints.length}
            aria-label="Featured projects"
          >
            {prints.map((print) => (
              <Link
                key={print.style}
                className={`work-print print-${print.style}`}
                href={`/work/${print.project.slug}`}
                aria-label={`View ${print.project.title}`}
              >
                <div className="print-image">
                  <Image
                    src={print.cover.src}
                    alt=""
                    width={print.cover.width}
                    height={print.cover.height}
                    unoptimized={print.cover.src.startsWith(
                      "/portfolio-media/",
                    )}
                    sizes="(max-width: 600px) 42vw, 300px"
                    preload={print.style === "engineering"}
                  />
                </div>
                <span className="print-caption">{print.label}</span>
              </Link>
            ))}
            <div className="designer-pointer" aria-hidden="true">
              <i />
              <span>Dimas</span>
            </div>
          </div>
        )}
      </section>
      <LogoStrip />
      <HomeServices projects={published} />
      <section
        tabIndex={-1}
        id="selected-work"
        className="shell work-section"
        aria-labelledby="selected-title"
      >
        <div className="work-title">
          <h2 id="selected-title">
            Selected work<span>.</span>
          </h2>
          <Link href="/work">View all work</Link>
        </div>
        <ProjectCatalog projects={projects} compact />
      </section>
      <MotionSpotlight projects={published} />
      <HomeAbout />
      <HomeContact />
    </>
  );
}
