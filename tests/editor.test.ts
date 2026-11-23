import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  endSession,
  getEditorProject,
  getImage,
  loginOwner,
  saveEditorProject,
  storeImage,
  validSession,
} from "../src/lib/editor-store";

test("owner edits survive reads, stale saves fail, and draft uploads stay private", () => {
  process.env.PORTFOLIO_DATA_DIR = mkdtempSync(
    path.join(tmpdir(), "portfolio-store-"),
  );
  const existing = getEditorProject("pionir-permadani-2026");
  assert.ok(existing);
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6X0AAAAASUVORK5CYII=",
    "base64",
  );
  const image = storeImage(png);
  const name = image.src.split("/").pop()!;
  const draft = {
    ...existing.project,
    slug: "editor-test",
    cover: { ...image, alt: "Event artwork" },
    publication: "draft",
    todos: [{ field: "publication", note: "Draft." }],
  };
  assert.equal(saveEditorProject(draft, null), 1);
  assert.ok(getImage(name, true));
  assert.equal(getImage(name, false), null);
  assert.throws(() => saveEditorProject(draft, null), /exists/);
  const published = { ...draft, publication: "published", todos: [] };
  assert.equal(saveEditorProject(published, 1), 2);
  assert.throws(() => saveEditorProject(draft, 1), /Another edit/);
  assert.equal(
    getEditorProject("editor-test")?.project.publication,
    "published",
  );
  assert.ok(getImage(name, false));
  saveEditorProject(draft, 2);
  assert.equal(getImage(name, false), null);
});

test("owner credentials are required and sign-out revokes the session", () => {
  process.env.PORTFOLIO_DATA_DIR = mkdtempSync(
    path.join(tmpdir(), "portfolio-auth-"),
  );
  delete process.env.PORTFOLIO_OWNER_PASSWORD;
  assert.equal(loginOwner("password"), null);
  process.env.PORTFOLIO_OWNER_PASSWORD = "only-for-this-test";
  assert.equal(loginOwner("wrong"), null);
  const token = loginOwner("only-for-this-test");
  assert.ok(token);
  assert.equal(validSession(token), true);
  endSession(token);
  assert.equal(validSession(token), false);
});
