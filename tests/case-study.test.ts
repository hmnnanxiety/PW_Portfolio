import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import test from "node:test";
import { CaseStudyLayout } from "../src/components/case-study-layout";
import { ProjectGallery } from "../src/components/project-detail";
import { projectSchema, type MediaAsset } from "../src/lib/project-schema";
import { caseStudySections } from "../src/content/projects/sections";

const image = (name: string): MediaAsset => ({
  kind: "image",
  src: `/${name}.png`,
  alt: name,
  width: 1200,
  height: 800,
  caption: name,
});
function render(gallery: MediaAsset[], motion = false, preview = false) {
  const project = projectSchema.parse({
    slug: "test",
    title: "Test",
    type: "case-study",
    categories: motion ? ["motion"] : [],
    todos: [{ field: "test", note: "Test fixture" }],
    gallery,
  });
  return renderToStaticMarkup(
    h(CaseStudyLayout, {
      project,
      preview,
      children: h(
        Fragment,
        null,
        caseStudySections.flatMap(([, label]) => [
          h("h2", { key: label }, label),
          h("p", { key: `${label}-copy` }, `${label} original narrative`),
        ]),
      ),
    }),
  );
}
test("case studies retain every narrative and omit empty media blocks", () => {
  const html = render([]);
  for (const [id, label] of caseStudySections) {
    assert.ok(html.includes(`id="${id}"`));
    assert.equal(html.split(`${label} original narrative`).length - 1, 1);
  }
  assert.ok(!html.includes('class="case-media '));
  assert.ok(!html.includes('id="more-project-media"'));
  assert.ok(html.indexOf('id="contribution"') < html.indexOf('id="process"'));
});
test("gallery order distributes evidence once and reserves the first video", () => {
  const html = render([
    image("early-one"),
    {
      kind: "youtube",
      url: "https://youtu.be/dQw4w9WgXcQ",
      caption: "Featured film",
    },
    image("early-two"),
    image("process-visual"),
    image("result-visual"),
    image("remaining"),
  ]);
  for (const name of [
    "early-one",
    "early-two",
    "process-visual",
    "result-visual",
    "remaining",
  ])
    assert.equal(html.split(`alt="${name}"`).length - 1, 1);
  assert.ok(html.indexOf('alt="early-one"') < html.indexOf('id="role"'));
  assert.ok(html.indexOf('id="contribution"') < html.indexOf("<iframe"));
  assert.ok(html.indexOf("<iframe") < html.indexOf('id="process"'));
  assert.ok(
    html.indexOf('alt="result-visual"') < html.indexOf('id="reflection"'),
  );
  assert.ok(
    html.indexOf('id="reflection"') < html.indexOf('id="more-project-media"'),
  );
  assert.ok(
    html.includes("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"),
  );
  assert.ok(html.includes('loading="lazy"'));
  assert.ok(html.includes('title="Test — Featured film"'));
  assert.ok(!html.includes("autoplay"));
});
test("native featured video retains poster, controls and captions", () => {
  const html = render([
    {
      kind: "video",
      src: "/fixture.mp4",
      title: "Native film",
      hasSpeech: true,
      captionsSrc: "/fixture.vtt",
      poster: {
        kind: "image",
        src: "/poster.png",
        alt: "Poster",
        width: 1920,
        height: 1080,
      },
    },
  ]);
  assert.ok(html.includes("case-media--featured"));
  assert.ok(html.includes('controls=""'));
  assert.ok(html.includes('preload="none"'));
  assert.ok(html.includes('poster="/poster.png"'));
  assert.ok(html.includes('aria-label="Native film"'));
  assert.ok(html.includes('kind="captions"'));
  assert.ok(!html.includes("autoPlay"));
});

test("motion preview has six compact sections and two neutral pending media slots", () => {
  const html = render([], true, true);
  assert.equal((html.match(/<h2 /g) ?? []).length, 6);
  for (const label of [
    "Overview",
    "My Role &amp; Contribution",
    "Selected Media",
    "Process",
    "Challenge",
    "Reflection",
  ])
    assert.ok(html.includes(label), label);
  assert.equal((html.match(/Project media — pending/g) ?? []).length, 2);
  for (const id of [
    "context",
    "contribution",
    "implementation",
    "result",
    "tools",
  ])
    assert.ok(!html.includes('id="' + id + '"'));
  for (const [, label] of caseStudySections.filter(([id]) => id !== "tools"))
    assert.equal(html.split(label + " original narrative").length - 1, 1);
});

test("motion production without gallery has no fake media or dead TOC link", () => {
  const html = render([], true, false);
  assert.ok(!html.includes("Project media — pending"));
  assert.ok(!html.includes('id="selected-media"'));
  assert.ok(!html.includes('href="#selected-media"'));
});

test("motion selected media follows reflection and retains ordered accessible media", () => {
  const html = render(
    [
      image("still"),
      { kind: "youtube", url: "https://youtu.be/dQw4w9WgXcQ", caption: "Film" },
      {
        kind: "video",
        src: "/native.mp4",
        title: "Native film",
        poster: {
          kind: "image",
          src: "/poster.png",
          alt: "Poster",
          width: 1920,
          height: 1080,
        },
        hasSpeech: false,
      },
    ],
    true,
  );
  assert.equal((html.match(/class="project-media-figure"/g) ?? []).length, 3);
  assert.ok(html.includes('class="selected-media-grid"'));
  assert.equal((html.match(/alt="still"/g) ?? []).length, 1);
  assert.ok(html.indexOf('id="selected-media"') < html.indexOf("<iframe"));
  assert.ok(
    html.indexOf('id="reflection"') < html.indexOf('id="selected-media"'),
  );
  assert.ok(html.indexOf('alt="still"') < html.indexOf("<iframe"));
  assert.ok(html.indexOf("<iframe") < html.indexOf("<video"));
  assert.ok(html.includes("youtube-nocookie.com/embed/"));
  assert.ok(html.includes('loading="lazy"'));
  assert.ok(html.includes('title="Test — Film"'));
  assert.ok(html.includes('controls=""'));
  assert.ok(!html.includes("autoplay"));
});

test("showcase galleries only render empty placeholders in preview", () => {
  const project = projectSchema.parse({
    slug: "gallery-test",
    title: "Gallery test",
    type: "showcase",
    categories: [],
    todos: [{ field: "media", note: "Media pending" }],
    gallery: [],
  });
  assert.equal(
    renderToStaticMarkup(h(ProjectGallery, { project, preview: false })),
    "",
  );
  const preview = renderToStaticMarkup(
    h(ProjectGallery, { project, preview: true }),
  );
  assert.equal((preview.match(/Project media — pending/g) ?? []).length, 2);
});
