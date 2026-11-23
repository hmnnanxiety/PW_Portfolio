"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { catalogFilters, catalogGroups, filters } from "@/content/taxonomy";
import { filterProjects } from "@/lib/project-repository";
import type { Project } from "@/lib/project-schema";
import "@/styles/catalog.css";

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
  const groups = catalogGroups.filter((group) =>
    project.categories.some((id) => group.categories.includes(id)),
  );
  const clips = project.gallery.filter(
    (media) => media.kind !== "image",
  ).length;
  const cover = project.cover;
  const card = (
    <>
      <div className="catalog-cover">
        {cover ? (
          <Image
            src={cover.src}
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
        {clips > 0 && (
          <span className="catalog-clip-count">
            <span aria-hidden="true">▶</span>
            {clips} {clips === 1 ? "clip" : "clips"}
          </span>
        )}
      </div>
      <div className="catalog-card-info">
        <p className="catalog-category">
          {groups.map((group) => group.label).join(" / ")}
          {project.year && (
            <>
              {" "}
              <span aria-hidden="true">·</span> {project.year}
            </>
          )}
        </p>
        <Heading>{project.title}</Heading>
        {project.role?.length ? (
          <p className="catalog-role">{project.role[0]}</p>
        ) : null}
      </div>
    </>
  );
  return preview ? (
    <div className="catalog-card">{card}</div>
  ) : (
    <Link href={`/work/${project.slug}`} className="catalog-card">
      {card}
    </Link>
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
  const [localFilter, setLocalFilter] = useState("all");
  const active = compact ? localFilter : initialFilter;
  const filtered = filterProjects(projects, active);
  const selected =
    filters.find((group) => group.id === active) ?? catalogFilters[0];
  const visible = compact ? filtered.slice(0, 4) : filtered;
  const visibleFilters = catalogFilters.some((filter) => filter.id === active)
    ? catalogFilters
    : [...catalogFilters, selected];
  return (
    <div className="project-catalog">
      <div
        className="catalog-filters"
        role="group"
        aria-label="Filter projects by discipline"
      >
        {visibleFilters.map((filter) =>
          compact ? (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active === filter.id}
              onClick={() => setLocalFilter(filter.id)}
            >
              {filter.label}
            </button>
          ) : (
            <Link
              key={filter.id}
              scroll={false}
              aria-current={active === filter.id ? "page" : undefined}
              href={
                filter.id === "all" ? "/work" : `/work?category=${filter.id}`
              }
            >
              {filter.label}
            </Link>
          ),
        )}
      </div>
      <p className="catalog-a11y" aria-live="polite" aria-atomic="true">
        {selected.label}. {visible.length} projects shown.
      </p>
      {visible.length ? (
        <ul key={active} className="catalog-grid">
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
              <button type="button" onClick={() => setLocalFilter("all")}>
                Show all selected work
              </button>
            ) : (
              <Link href="/work" scroll={false}>
                Show all projects
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
