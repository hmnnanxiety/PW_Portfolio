import Image from "next/image";
import Link from "next/link";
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
            <span>Software</span>
            <em>&amp; motion.</em>
          </h1>
          <p className="intro-summary">
            I study software engineering at UGM, build web apps, and edit films
            for live events.
          </p>
          <a className="ink-button" href="#selected-work">
            Explore my work <span aria-hidden="true">↓</span>
          </a>
        </div>
        <MotionSpotlight projects={published} />
      </section>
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
