import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { projectRecords } from "@/content/projects/records";
import {
  projectCollectionSchema,
  projectSchema,
  type Project,
} from "@/lib/project-schema";

const seeds = projectCollectionSchema.parse(projectRecords);
const dbFile = () =>
  path.resolve(
    process.env.PORTFOLIO_DATA_DIR || ".portfolio-data",
    "portfolio.sqlite",
  );
let database: DatabaseSync | undefined;
let openedFile = "";

function db() {
  const file = dbFile();
  if (database && openedFile === file) return database;
  database?.close();
  mkdirSync(path.dirname(file), { recursive: true });
  const next = new DatabaseSync(file);
  next.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS projects (slug TEXT PRIMARY KEY, data TEXT NOT NULL, revision INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS images (name TEXT PRIMARY KEY, bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS image_previews (name TEXT PRIMARY KEY, bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS login_window (id INTEGER PRIMARY KEY, started INTEGER NOT NULL, attempts INTEGER NOT NULL);
  `);
  database = next;
  openedFile = file;
  return next;
}

export function listEditorProjects() {
  const all = new Map(
    seeds.map((project) => [project.slug, { project, revision: 0 }]),
  );
  for (const row of db()
    .prepare("SELECT data,revision FROM projects ORDER BY rowid")
    .all()) {
    const project = projectSchema.parse(JSON.parse(String(row.data)));
    all.set(project.slug, { project, revision: Number(row.revision) });
  }
  return Array.from(all.values());
}

export function getEditorProject(slug: string) {
  return listEditorProjects().find((entry) => entry.project.slug === slug);
}

export function saveEditorProject(input: unknown, revision: number | null) {
  const project = projectSchema.parse(input);
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try {
    const existing = getEditorProject(project.slug);
    if ((existing?.revision ?? null) !== revision) {
      throw new Error(
        revision === null
          ? "This project URL already exists."
          : "Another edit was saved. Reload the editor before saving again.",
      );
    }
    const version = (revision ?? 0) + 1;
    database
      .prepare(
        "INSERT INTO projects VALUES (?,?,?) ON CONFLICT(slug) DO UPDATE SET data=excluded.data,revision=excluded.revision",
      )
      .run(project.slug, JSON.stringify(project), version);
    database.exec("COMMIT");
    return version;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

const tokenHash = (token: string) =>
  createHash("sha256")
    .update(token)
    .update("\0")
    .update(process.env.PORTFOLIO_OWNER_PASSWORD || "")
    .digest("hex");
export const sessionSeconds = 8 * 60 * 60;

export function loginOwner(password: string) {
  const secret = process.env.PORTFOLIO_OWNER_PASSWORD;
  if (!secret || !password || password.length > 2048) return null;
  const now = Date.now();
  const attempts = db()
    .prepare(
      `
    INSERT INTO login_window VALUES (1, ?, 1) ON CONFLICT(id) DO UPDATE SET
    attempts=CASE WHEN started <= ? THEN 1 ELSE attempts+1 END,
    started=CASE WHEN started <= ? THEN excluded.started ELSE started END RETURNING attempts
  `,
    )
    .get(now, now - 60_000, now - 60_000);
  if (Number(attempts?.attempts) > 12) return null;
  const hash = (v: string) => createHash("sha256").update(v).digest();
  if (!timingSafeEqual(hash(password), hash(secret))) return null;
  const token = randomBytes(32).toString("hex");
  db().prepare("DELETE FROM sessions WHERE expires <= ?").run(now);
  db()
    .prepare("INSERT INTO sessions VALUES (?,?)")
    .run(tokenHash(token), now + sessionSeconds * 1000);
  return token;
}

export function validSession(token?: string) {
  return Boolean(
    process.env.PORTFOLIO_OWNER_PASSWORD &&
    token &&
    /^[a-f0-9]{64}$/.test(token) &&
    db()
      .prepare("SELECT 1 FROM sessions WHERE token=? AND expires > ?")
      .get(tokenHash(token), Date.now()),
  );
}

export function endSession(token: string) {
  db().prepare("DELETE FROM sessions WHERE token=?").run(tokenHash(token));
}

export function storeImage(bytes: Buffer) {
  const signature = Buffer.from("89504e470d0a1a0a", "hex");
  if (
    bytes.length < 45 ||
    !bytes.subarray(0, 8).equals(signature) ||
    bytes.toString("ascii", 12, 16) !== "IHDR" ||
    bytes.subarray(-8, -4).toString("ascii") !== "IEND"
  ) {
    throw new Error("Choose a valid image.");
  }
  const width = bytes.readUInt32BE(16),
    height = bytes.readUInt32BE(20);
  if (!width || !height || width > 2400 || height > 2400)
    throw new Error("The image is too large.");
  const name = createHash("sha256").update(bytes).digest("hex") + ".png";
  db().prepare("INSERT OR IGNORE INTO images VALUES (?,?)").run(name, bytes);
  return {
    kind: "image" as const,
    src: "/portfolio-media/" + name,
    width,
    height,
  };
}

export function getImage(name: string, owner: boolean) {
  if (!/^[a-f0-9]{64}\.png$/.test(name)) return null;
  const src = "/portfolio-media/" + name;
  if (
    !owner &&
    !listEditorProjects().some(
      ({ project }) =>
        project.publication === "published" && referencesImage(project, src),
    )
  )
    return null;
  return db().prepare("SELECT bytes FROM images WHERE name=?").get(name)
    ?.bytes as Uint8Array | undefined;
}

// The route checks visibility on the original before requesting a derivative.
export async function coverThumbnail(name: string, original: Uint8Array) {
  const cached = db()
    .prepare("SELECT bytes FROM image_previews WHERE name=?")
    .get(name);
  if (cached) return cached.bytes as Uint8Array;
  const { default: sharp } = await import("sharp");
  const bytes = await sharp(original)
    .resize({ width: 960, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();
  db()
    .prepare("INSERT OR IGNORE INTO image_previews VALUES (?,?)")
    .run(name, bytes);
  return bytes;
}

function referencesImage(project: Project, src: string) {
  return (
    project.cover?.src === src ||
    project.seo?.image?.src === src ||
    project.gallery.some((media) =>
      media.kind === "image"
        ? media.src === src
        : media.kind === "video" && media.poster.src === src,
    )
  );
}
