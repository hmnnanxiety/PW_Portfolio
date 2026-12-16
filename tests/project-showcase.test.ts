import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import assert from "node:assert/strict";
import test from "node:test";
import { ProjectShowcase } from "../src/components/project-showcase";
import { projectSchema } from "../src/lib/project-schema";

test("showcase puts evidence before optional narrative and retains authored content once", () => {
  const project = projectSchema.parse({
    slug: "test",
    title: "Test",
    type: "case-study",
    categories: ["motion"],
    todos: [{ field: "test", note: "Fixture" }],
    highlights: {
      brief: "The brief",
      contribution: "My contribution",
      takeaway: "What I learned",
    },
    gallery: [
      { kind: "youtube", url: "https://youtu.be/dQw4w9WgXcQ", caption: "Film" },
    ],
  });
  const html = renderToStaticMarkup(
    h(ProjectShowcase, {
      project,
      children: h(
        Fragment,
        null,
        h("h2", null, "Overview"),
        h("p", null, "Original overview"),
        h("h2", null, "Process"),
        h("p", null, "Original process"),
      ),
    }),
  );
  assert.ok(html.indexOf("My contribution") < html.indexOf("<iframe"));
  assert.ok(html.indexOf("<iframe") < html.indexOf("Want the details?"));
  for (const narrative of ["Original overview", "Original process"])
    assert.equal(html.split(narrative).length - 1, 1);
  assert.ok(html.includes('id="overview"'));
  assert.ok(html.includes('id="process"'));
  assert.equal((html.match(/<summary>/g) ?? []).length, 2);
  assert.ok(!html.includes("autoplay"));
});

test("unverified projects do not acquire fabricated highlights", () => {
  const project = projectSchema.parse({
    slug: "pending",
    title: "Pending",
    type: "case-study",
    categories: [],
    todos: [{ field: "content", note: "Pending" }],
  });
  const html = renderToStaticMarkup(
    h(ProjectShowcase, { project, children: null }),
  );
  assert.ok(!html.includes("Project at a glance"));
  assert.ok(!html.includes("Want the details?"));
});
