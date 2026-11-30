import Image from "next/image";
import { coverPreview } from "@/lib/cover-preview";
import { MotionLink as Link } from "@/components/route-curtain";
import { ServiceFolder } from "@/components/service-folder";
import { ServicesStack } from "@/components/services-stack";
import { catalogGroups } from "@/content/taxonomy";
import { filterProjects } from "@/lib/project-repository";
import type { Project } from "@/lib/project-schema";
import "@/styles/home-services.css";

const services = {
  engineering: {
    summary:
      "I build websites and interfaces, from travel guides to tools that bring public data into the browser.",
    skills: ["HTML & CSS", "React", "TypeScript"],
  },
  "data-science": {
    summary:
      "I work with public datasets and write Python pipelines that make dashboard data easier to find and reuse.",
    skills: ["Python", "SQLite", "Apache Superset"],
  },
  "ui-ux": {
    summary:
      "I use Figma to work through layouts, prototype interactions, and design components for the web.",
    skills: ["Figma", "Prototyping", "UI components"],
  },
  "motion-media": {
    summary:
      "I edit event films and create the motion graphics, visual effects, and animated characters that go into them.",
    skills: ["Motion graphics", "Video editing", "VFX", "Blender"],
  },
};

type ServiceId = keyof typeof services;
type ServiceCardProps = {
  id: ServiceId;
  title: string;
  projects: Project[];
};

function ServiceCard({ id, title, projects }: ServiceCardProps) {
  const { summary, skills } = services[id];
  const lead = projects[0];
  const proof = lead?.highlights?.brief ?? lead?.summary;
  const previews = projects
    .flatMap(({ title, slug, cover }) =>
      cover ? [{ title, slug, cover }] : [],
    )
    .slice(0, 3);

  return (
    <li className="service-slot">
      <div className="service-wipe">
        <article
          className="service-card"
          data-service={id}
          aria-labelledby={`service-${id}`}
        >
          <span className="service-spotlight" aria-hidden="true">
            <span className="service-light" />
          </span>
          <header className="service-card-intro">
            <h3 id={`service-${id}`}>{title}</h3>
            <p>{summary}</p>
          </header>
          <div
            className="service-card-details"
            data-has-previews={previews.length > 0}
          >
            <div className="service-proof">
              {proof && (
                <p data-service-reveal>
                  <strong>{lead.title}</strong>
                  {proof}
                </p>
              )}
              <ul
                className="service-tags"
                role="list"
                aria-label="Skills and tools"
                data-service-reveal
              >
                {skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
              {lead && (
                <Link
                  className="home-text-link"
                  href={`/work?category=${id}`}
                  aria-label={`See related work in ${title}`}
                  data-service-reveal
                >
                  See related work
                </Link>
              )}
            </div>
            {previews.length > 0 && (
              <ServiceFolder service={title}>
                <ul
                  className="service-previews"
                  aria-label="Project previews"
                  role="list"
                >
                  {previews.map(({ title, slug, cover }) => (
                    <li key={slug} data-service-reveal>
                      <Link href={`/work/${slug}`}>
                        <Image
                          src={coverPreview(cover.src)}
                          width={cover.width}
                          height={cover.height}
                          alt=""
                          sizes="(min-width: 800px) 24vw, 80vw"
                          unoptimized={cover.src.startsWith(
                            "/portfolio-media/",
                          )}
                        />
                        <span>{title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </ServiceFolder>
            )}
          </div>
        </article>
      </div>
    </li>
  );
}

function isServiceId(id: string): id is ServiceId {
  return Object.prototype.hasOwnProperty.call(services, id);
}

export function HomeServices({ projects }: { projects: Project[] }) {
  return (
    <section
      id="services"
      className="shell services-section"
      tabIndex={-1}
      aria-labelledby="services-title"
    >
      <span id="skills" className="services-legacy-anchor" aria-hidden="true" />
      <header className="services-intro">
        <p className="section-label">Services</p>
        <h2 className="section-title" id="services-title">
          What I do<span>.</span>
        </h2>
        <p className="services-intro-copy">
          I build for the web, work with data, and make motion graphics for live
          events.
        </p>
      </header>
      <ServicesStack>
        {catalogGroups.map(({ id, label }) =>
          isServiceId(id) ? (
            <ServiceCard
              key={id}
              id={id}
              title={label}
              projects={filterProjects(projects, id)}
            />
          ) : null,
        )}
      </ServicesStack>
    </section>
  );
}
