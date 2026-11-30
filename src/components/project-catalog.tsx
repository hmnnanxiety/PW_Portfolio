"use client";

import Image from "next/image";
import { coverPreview } from "@/lib/cover-preview";
import { MotionLink as Link } from "@/components/route-curtain";
import { useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { catalogFilters, catalogGroups, filters } from "@/content/taxonomy";
import { filterProjects, parseWorkFilter } from "@/lib/project-repository";
import type { Project } from "@/lib/project-schema";
import { youtubeVideoId } from "@/lib/youtube";
import "@/styles/catalog.css";

const featuredPageSize = 4;

export function CatalogCard({
  project,
  preview = false,
  heading = "h3",
}: {
  project: Project;
  preview?: boolean;
  heading?: "h2" | "h3";
}) {
  const Heading = heading;
  const [playing, setPlaying] = useState(false);
  const clip = project.gallery.find((item) => item.kind !== "image");
  const groups = catalogGroups.filter((group) =>
    project.categories.some((id) => group.categories.includes(id)),
  );
  const tags = Array.from(
    new Set([
      ...groups.map((group) => group.label),
      ...project.tags,
      ...(project.tools ?? []),
    ]),
  ).slice(0, 3);
  const links = project.links;
  const secondary = [
    { href: links?.live, label: "Open live project" },
    { href: links?.external, label: "Related project link" },
    { href: links?.github, label: "View code" },
  ].find((link) => link.href);
  const clips = project.gallery.filter(
    (media) => media.kind !== "image",
  ).length;
  const cover = project.cover;
  return (
    <article className="catalog-card">
      <div className="catalog-cover" data-playing={playing}>
        {cover ? (
          <Image
            src={coverPreview(cover.src)}
            alt={cover.alt}
            width={cover.width}
            height={cover.height}
            unoptimized={cover.src.startsWith("/portfolio-media/")}
            sizes="(max-width: 700px) 92vw, 47vw"
          />
        ) : (
          <span className="catalog-monogram" aria-hidden="true">
            {project.title.slice(0, 1)}
          </span>
        )}
        {tags.length > 0 && (
          <ul className="catalog-tags" aria-label="Project tags">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
        {clip && !preview ? (
          <>
            <button
              type="button"
              className="catalog-clip-count catalog-play"
              aria-expanded={playing}
              aria-label={`${playing ? "Close" : "Play"} preview: ${clip.caption ?? project.title}`}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? "Close preview" : "▶ Preview"}
            </button>
            {playing &&
              (clip.kind === "youtube" ? (
                <iframe
                  className="catalog-player"
                  title={clip.caption ?? project.title}
                  src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId(clip.url)}?autoplay=1&mute=1`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <video
                  className="catalog-player"
                  controls
                  autoPlay
                  muted
                  playsInline
                  aria-label={clip.title}
                  src={clip.src}
                >
                  {clip.captionsSrc && (
                    <track kind="captions" src={clip.captionsSrc} default />
                  )}
                </video>
              ))}
          </>
        ) : (
          clips > 0 && (
            <span className="catalog-clip-count">
              <span aria-hidden="true">▶</span>
              {clips} {clips === 1 ? "clip" : "clips"}
            </span>
          )
        )}
      </div>
      <div className="catalog-card-info">
        <div className="catalog-title-row">
          <Heading>{project.title}</Heading>
          {project.year && <span>{project.year}</span>}
        </div>
        {project.summary && (
          <p className="catalog-summary">{project.summary}</p>
        )}
        <div className="catalog-actions">
          {preview ? (
            <span className="ink-button">View project</span>
          ) : (
            <Link
              className="ink-button catalog-project-link"
              href={`/work/${project.slug}`}
              aria-label={`View project: ${project.title}`}
            >
              View project
            </Link>
          )}
          {secondary &&
            (preview ? (
              <span className="quiet-button">{secondary.label}</span>
            ) : (
              <a
                className="quiet-button"
                href={secondary.href}
                aria-label={`${secondary.label}: ${project.title}`}
              >
                {secondary.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
        </div>
      </div>
    </article>
  );
}

export function ProjectCatalog({
  projects,
  compact = false,
  initialFilter = "all",
}: {
  projects: Project[];
  compact?: boolean;
  initialFilter?: string;
}) {
  const search = useSearchParams();
  const [limit, setLimit] = useState(featuredPageSize);
  const grid = useRef<HTMLUListElement>(null);
  const catalogId = useId();
  const active = compact
    ? parseWorkFilter(search.get("category") ?? undefined).filter.id
    : initialFilter;
  const filtered = filterProjects(projects, active);
  const selected =
    filters.find((group) => group.id === active) ?? catalogFilters[0];
  const visible = compact ? filtered.slice(0, limit) : filtered;
  const nextCount = Math.min(
    featuredPageSize,
    filtered.length - visible.length,
  );
  const visibleFilters = catalogFilters.some((filter) => filter.id === active)
    ? catalogFilters
    : [...catalogFilters, selected];
  function selectFilter(id: string) {
    const url = new URL(window.location.href);
    if (id === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", id);
    window.history.replaceState(null, "", url);
    setLimit(featuredPageSize);
  }

  function showMore() {
    flushSync(() => setLimit(limit + featuredPageSize));
    grid.current?.children[visible.length]?.querySelector("a")?.focus();
  }

  return (
    <div className="project-catalog">
      <div
        className="catalog-filters"
        role="group"
        aria-label="Filter projects by discipline"
      >
        {visibleFilters.map((filter) => {
          const count = filterProjects(projects, filter.id).length;
          const countId = `${catalogId}-${filter.id}`;
          const label = (
            <>
              <span className="filter-window">
                <span data-label={filter.label}>{filter.label}</span>
              </span>
              <span className="catalog-filter-count" id={countId}>
                {count}
                <span className="sr-only">
                  {" "}
                  {count === 1 ? "project" : "projects"}
                </span>
              </span>
            </>
          );
          return compact ? (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active === filter.id}
              aria-label={filter.label}
              aria-describedby={countId}
              onClick={() => selectFilter(filter.id)}
            >
              {label}
            </button>
          ) : (
            <Link
              key={filter.id}
              scroll={false}
              aria-label={filter.label}
              aria-describedby={countId}
              aria-current={active === filter.id ? "page" : undefined}
              href={
                filter.id === "all" ? "/work" : `/work?category=${filter.id}`
              }
            >
              {label}
            </Link>
          );
        })}
      </div>
      <p className="catalog-a11y" aria-live="polite" aria-atomic="true">
        {selected.label}. Showing {visible.length} of {filtered.length}{" "}
        projects.
      </p>
      {visible.length ? (
        <ul key={active} ref={grid} className="catalog-grid">
          {visible.map((project) => (
            <li key={project.slug}>
              <CatalogCard project={project} heading={compact ? "h3" : "h2"} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="catalog-empty">
          <p>
            {active === "all"
              ? "Projects will appear here as they are published."
              : `No ${compact ? "featured " : ""}projects in this category yet.`}
          </p>
          {active !== "all" &&
            (compact ? (
              <button type="button" onClick={() => selectFilter("all")}>
                Show all selected work
              </button>
            ) : (
              <Link href="/work" scroll={false}>
                Show all projects
              </Link>
            ))}
        </div>
      )}
      {nextCount > 0 && (
        <div className="catalog-more">
          <button className="quiet-button" type="button" onClick={showMore}>
            Show {nextCount} more {nextCount === 1 ? "project" : "projects"}
          </button>
        </div>
      )}
    </div>
  );
}
