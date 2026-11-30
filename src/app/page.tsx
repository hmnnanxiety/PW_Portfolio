import Image from "next/image";
import { MotionLink as Link } from "@/components/route-curtain";
import { ProjectCatalog } from "@/components/project-catalog";
import { getPublishedProjects } from "@/lib/projects";
import {
  HomeAbout,
  HomeContact,
  MotionSpotlight,
} from "@/components/home-sections";
import { LogoStrip } from "@/components/logo-strip";
import { HomeServices } from "@/components/home-services";
import "@/styles/home-sections.css";
import "@/styles/motion-edition.css";

export const dynamic = "force-dynamic";

export default function Home() {
  const published = getPublishedProjects().sort(
    (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
  );
  const projects = published.filter((project) => project.featured);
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
      <div className="shell edition-reel">
        <div>
          <p className="edition-statement">
            I build web apps, work with data, and cut films for{" "}
            <em>live events.</em>
          </p>
          <a className="home-text-link" href="#services">
            My services ↓
          </a>
        </div>
        <MotionSpotlight projects={published} />
      </div>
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
      <HomeServices projects={published} />
      <LogoStrip />
      <HomeAbout />
      <HomeContact />
    </>
  );
}
