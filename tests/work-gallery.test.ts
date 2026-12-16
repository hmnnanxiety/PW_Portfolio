import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { WorkGallery } from "../src/components/work-gallery";

test("event film previews provide a playback action and direct link before embedding a player", () => {
  const html = renderToStaticMarkup(createElement(WorkGallery, {
    event: true,
    gallery: [{ kind: "youtube", url: "https://youtu.be/dQw4w9WgXcQ", caption: "Stage opener" }],
  }));
  assert.match(html, /Event films/);
  assert.match(html, /aria-label="Play Stage opener"/);
  assert.match(html, /href="https:\/\/youtu\.be\/dQw4w9WgXcQ"/);
  assert.doesNotMatch(html, /<iframe/);
});

test("an empty gallery does not produce a public placeholder", () => {
  assert.equal(renderToStaticMarkup(createElement(WorkGallery, { gallery: [] })), "");
});
