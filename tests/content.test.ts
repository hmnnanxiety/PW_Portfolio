import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectGallery } from "../src/components/project-detail";
import { ProjectCard } from "../src/components/project-card";
import { youtubeVideoId } from "../src/lib/youtube";
import test from "node:test";
import assert from "node:assert/strict";
import { projectRecords } from "../src/content/projects/records";
import {
  projectCollectionSchema,
  projectSchema,
  imageSchema,
  mediaSchema,
} from "../src/lib/project-schema";
import {
  createProjectRepository,
  filterProjects,
  parseWorkFilter,
} from "../src/lib/project-repository";

test("public repository excludes draft list, featured entries, and direct slugs", () => {
  const repository = createProjectRepository(projectRecords);
  const published = projectRecords.filter(
    (project) => project.publication === "published",
  );
  assert.deepEqual(
    repository.list().map((project) => project.slug),
    published.map((project) => project.slug),
  );
  const featured = published
    .filter((project) => project.featured)
    .sort(
      (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
    );
  assert.deepEqual(
    repository.featured().map((project) => project.slug),
    featured.map((project) => project.slug),
  );
  assert.equal(repository.bySlug("orca"), undefined);
  assert.equal(
    repository.bySlug("orca", { includeDrafts: true })?.slug,
    "orca",
  );
});
test("incomplete content cannot be published", () => {
  const result = projectSchema.safeParse({
    ...projectRecords.find((project) => project.slug === "orca"),
    publication: "published",
  });
  assert.equal(result.success, false);
  if (!result.success)
    for (const field of ["year", "role", "summary", "contentReviewed", "todos"])
      assert.ok(result.error.issues.some((issue) => issue.path[0] === field));
});
test("fixtures cannot become published even when metadata is filled", () => {
  const result = projectSchema.safeParse({
    ...projectRecords[0],
    fixture: true,
    publication: "published",
    summary: "Test fixture only",
    year: 2026,
    role: ["Test role"],
    cover: {
      kind: "image",
      src: "/test.webp",
      alt: "Test only",
      width: 10,
      height: 10,
    },
    contentReviewed: true,
    todos: [],
  });
  assert.equal(result.success, false);
  if (!result.success)
    assert.ok(result.error.issues.some((issue) => issue.path[0] === "fixture"));
});
test("duplicate slugs fail collection validation", () => {
  assert.equal(
    projectCollectionSchema.safeParse([projectRecords[0], projectRecords[0]])
      .success,
    false,
  );
});
test("category filters support multi-category projects and Visual grouping", () => {
  const projects = projectCollectionSchema.parse([
    {
      slug: "web",
      title: "Web",
      type: "showcase",
      categories: ["frontend", "ai-ml"],
      todos: [{ field: "content", note: "Fixture" }],
    },
    {
      slug: "film",
      title: "Film",
      type: "showcase",
      categories: ["motion", "design"],
      todos: [{ field: "content", note: "Fixture" }],
    },
  ]);
  for (const id of ["frontend", "ai-ml", "engineering", "data-science"])
    assert.deepEqual(
      filterProjects(projects, id).map((project) => project.slug),
      ["web"],
    );
  for (const id of ["motion", "visual", "motion-media"])
    assert.deepEqual(
      filterProjects(projects, id).map((project) => project.slug),
      ["film"],
    );
  assert.deepEqual(filterProjects(projects, "ui-ux"), []);
});
test("URL filters handle absent, repeated, and unknown values predictably", () => {
  assert.equal(parseWorkFilter(undefined).filter.id, "all");
  assert.equal(parseWorkFilter(["software", "design"]).filter.id, "software");
  assert.equal(parseWorkFilter("unknown").invalid, true);
  assert.equal(parseWorkFilter("unknown").filter.id, "all");
});
test("media rejects traversal, invalid sizes, missing alt, and speech without captions", () => {
  const image = {
    kind: "image",
    src: "/cover.webp",
    alt: "Test",
    width: 10,
    height: 10,
  };
  assert.equal(
    imageSchema.safeParse({ ...image, src: "/../secret" }).success,
    false,
  );
  assert.equal(imageSchema.safeParse({ ...image, width: 0 }).success, false);
  assert.equal(imageSchema.safeParse({ ...image, alt: "" }).success, false);
  assert.equal(
    mediaSchema.safeParse({
      kind: "video",
      src: "/movie.mp4",
      title: "Test",
      poster: image,
      hasSpeech: true,
    }).success,
    false,
  );
});
test("unsafe external links and unknown categories fail validation", () => {
  assert.equal(
    projectSchema.safeParse({
      ...projectRecords[1],
      links: { live: "javascript:alert(1)" },
    }).success,
    false,
  );
  assert.equal(
    projectSchema.safeParse({ ...projectRecords[1], categories: ["invented"] })
      .success,
    false,
  );
});

const minimalPublished = {
  slug: "test-project",
  title: "Test project",
  type: "showcase",
  publication: "published",
  summary: "A verified project summary.",
  year: 2025,
  categories: ["design"],
  role: ["Designer"],
  contentReviewed: true,
};

test("published projects accept absent or null covers and normalize defaults", () => {
  for (const input of [
    minimalPublished,
    { ...minimalPublished, cover: null },
  ]) {
    const project = projectSchema.parse(input);
    assert.equal(project.cover, null);
    assert.deepEqual(project.tags, []);
    assert.deepEqual(project.gallery, []);
    assert.deepEqual(project.todos, []);
    assert.equal(project.fixture, false);
    assert.equal(project.featured, false);
    assert.equal(
      createProjectRepository([input]).bySlug("test-project")?.title,
      "Test project",
    );
  }
  assert.equal(
    projectSchema.safeParse({ ...minimalPublished, contentReviewed: undefined })
      .success,
    false,
  );
});

test("YouTube accepts common links and rejects non-video or unsafe URLs", () => {
  for (const url of [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&autoplay=1",
    "https://youtu.be/dQw4w9WgXcQ?si=example",
    "https://youtube.com/shorts/dQw4w9WgXcQ",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ]) {
    assert.equal(mediaSchema.safeParse({ kind: "youtube", url }).success, true);
    assert.equal(youtubeVideoId(url), "dQw4w9WgXcQ");
  }
  for (const url of [
    "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ",
    "https://example.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/playlist?list=example",
    "https://youtu.be/too-short",
    "https://youtu.be/dQw4w9WgXcQ/extra",
    "javascript:alert(1)",
    "not a URL",
  ]) {
    assert.equal(
      mediaSchema.safeParse({ kind: "youtube", url }).success,
      false,
    );
    assert.equal(youtubeVideoId(url), null);
  }
});

test("gallery renders local images, native captioned video, and lazy private YouTube embeds", () => {
  const image = {
    kind: "image",
    src: "/test.webp",
    alt: "Test image",
    width: 640,
    height: 360,
  };
  const project = projectSchema.parse({
    ...minimalPublished,
    gallery: [
      image,
      {
        kind: "video",
        src: "/test.mp4",
        title: "Native video",
        poster: image,
        hasSpeech: true,
        captionsSrc: "/test.vtt",
      },
      {
        kind: "youtube",
        url: "https://youtu.be/dQw4w9WgXcQ?autoplay=1",
        caption: "After Movie",
      },
    ],
  });
  const html = renderToStaticMarkup(createElement(ProjectGallery, { project }));
  assert.match(html, /<img[^>]*alt="Test image"/);
  assert.match(html, /<video[^>]*controls=""[^>]*preload="none"/);
  assert.match(html, /<source src="\/test.mp4"/);
  assert.match(html, /<track[^>]*src="\/test.vtt"/);
  assert.match(html, /https:\/\/www.youtube-nocookie.com\/embed\/dQw4w9WgXcQ/);
  assert.match(html, /title="Test project \u2014 After Movie"/);
  assert.match(html, /class="aspect-video w-full border-0"/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /allowFullScreen=""/);
  assert.doesNotMatch(html, /autoplay/i);
  const card = renderToStaticMarkup(createElement(ProjectCard, { project }));
  assert.match(card, /Project cover \u2014 pending/);
});
