"use client";
import { useState, type FormEvent } from "react";
import Image from "next/image";
import { CatalogCard } from "@/components/project-catalog";
import { categories } from "@/content/taxonomy";
import type { Project, MediaAsset, ImageAsset } from "@/lib/project-schema";
import { youtubeVideoId } from "@/lib/youtube";
import { saveProject } from "../actions";
import { uploadImage } from "./upload-image";

const mediaNames = { image: "Image", youtube: "YouTube clip", video: "Video" };
const acceptImages = "image/png,image/jpeg,image/webp,image/avif";

export function ProjectEditor({
  initial,
  revision,
}: {
  initial: Project;
  revision: number | null;
}) {
  const [project, setProject] = useState(initial);
  const [version, setVersion] = useState(revision);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [clip, setClip] = useState("");
  const [roleText, setRoleText] = useState(initial.role?.join(", ") ?? "");
  const [preview, setPreview] = useState(false);
  const update = <K extends keyof Project>(key: K, value: Project[K]) =>
    setProject((p) => ({ ...p, [key]: value }));

  async function upload(files: File[], cover: boolean) {
    if (!files.length) return;
    setBusy(true);
    setNotice("Uploading images…");
    try {
      const images: ImageAsset[] = [];
      for (const file of files) images.push(await uploadImage(file));
      setProject((p) =>
        cover
          ? { ...p, cover: images[0] }
          : { ...p, gallery: [...p.gallery, ...images] },
      );
      setNotice("Image ready. Save your project to keep this change.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  function changeMedia(index: number, value: MediaAsset) {
    update(
      "gallery",
      project.gallery.map((media, i) => (i === index ? value : media)),
    );
  }
  function move(index: number, step: number) {
    const items = [...project.gallery];
    [items[index], items[index + step]] = [items[index + step], items[index]];
    update("gallery", items);
  }
  function addClip() {
    if (!youtubeVideoId(clip.trim())) {
      setNotice("Enter a valid YouTube video URL.");
      return;
    }
    update("gallery", [
      ...project.gallery,
      { kind: "youtube", url: clip.trim() },
    ]);
    setClip("");
    setNotice("");
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (clip.trim()) {
      setNotice("Add the YouTube clip or clear its URL before saving.");
      return;
    }
    setBusy(true);
    setNotice("");
    const publish = project.publication === "published";
    const record = {
      ...project,
      role: roleText.trim()
        ? roleText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : null,
      contentReviewed: publish || project.contentReviewed,
      todos: publish
        ? []
        : project.todos.length
          ? project.todos
          : [{ field: "publication", note: "Draft in progress." }],
    };
    try {
      const result = await saveProject(record, version);
      if ("error" in result) {
        setNotice(result.error ?? "Could not save.");
        return;
      }
      setProject(record);
      setVersion(result.revision);
      window.history.replaceState(
        null,
        "",
        "/dev/edit?slug=" + encodeURIComponent(record.slug),
      );
      setNotice(
        publish ? "Published. Your catalog is up to date." : "Draft saved.",
      );
    } catch {
      setNotice("Could not reach the server. Try saving again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="studio-form">
      <fieldset disabled={busy}>
        <legend>Project details</legend>
        <div className="studio-columns">
          <label>
            Title
            <input
              required
              value={project.title}
              onChange={(e) => update("title", e.target.value)}
            />
          </label>
          <label>
            Project URL slug
            <input
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              readOnly={version !== null}
              value={project.slug}
              onChange={(e) => update("slug", e.target.value)}
            />
          </label>
        </div>
        <label>
          Summary
          <textarea
            rows={3}
            value={project.summary ?? ""}
            onChange={(e) => update("summary", e.target.value || null)}
          />
        </label>
        <div className="studio-columns">
          <label>
            Role (separate with commas)
            <input
              value={roleText}
              onChange={(e) => setRoleText(e.target.value)}
            />
          </label>
          <label>
            Year
            <input
              type="number"
              min="1900"
              max="2100"
              value={project.year ?? ""}
              onChange={(e) =>
                update("year", e.target.value ? Number(e.target.value) : null)
              }
            />
          </label>
        </div>
        <fieldset className="studio-checks">
          <legend>Categories</legend>
          {categories.map((cat) => (
            <label key={cat.id}>
              <input
                type="checkbox"
                checked={project.categories.includes(cat.id)}
                onChange={(e) =>
                  update(
                    "categories",
                    e.target.checked
                      ? [...project.categories, cat.id]
                      : project.categories.filter((c) => c !== cat.id),
                  )
                }
              />
              {cat.label}
            </label>
          ))}
        </fieldset>
        <h2>Cover</h2>
        <label>
          Upload cover image
          <input
            type="file"
            accept={acceptImages}
            onChange={(e) => {
              void upload(Array.from(e.target.files ?? []), true);
              e.target.value = "";
            }}
          />
        </label>
        {project.cover && (
          <div className="studio-cover">
            <Image
              src={project.cover.src}
              alt={project.cover.alt}
              width={200}
              height={125}
              unoptimized
            />
            <label>
              Cover description
              <input
                required
                value={project.cover.alt}
                onChange={(e) =>
                  update("cover", { ...project.cover!, alt: e.target.value })
                }
              />
            </label>
            <button
              type="button"
              className="quiet"
              onClick={() => update("cover", null)}
            >
              Remove cover
            </button>
          </div>
        )}
        <h2>Gallery</h2>
        <label>
          Add images
          <input
            type="file"
            accept={acceptImages}
            multiple
            onChange={(e) => {
              void upload(Array.from(e.target.files ?? []), false);
              e.target.value = "";
            }}
          />
        </label>
        <div className="studio-inline">
          <label>
            YouTube clip URL
            <input
              type="url"
              value={clip}
              onChange={(e) => setClip(e.target.value)}
            />
          </label>
          <button type="button" className="quiet" onClick={addClip}>
            Add clip
          </button>
        </div>
        {project.gallery.map((media, i) => (
          <div className="studio-media-row" key={i}>
            <strong>
              {i + 1}. {mediaNames[media.kind]}
            </strong>
            {media.kind === "image" && (
              <Image
                src={media.src}
                alt={media.alt}
                unoptimized
                width={92}
                height={64}
              />
            )}
            {media.kind === "youtube" && (
              <label>
                Video URL
                <input
                  type="url"
                  required
                  value={media.url}
                  onChange={(e) =>
                    changeMedia(i, { ...media, url: e.target.value })
                  }
                />
              </label>
            )}
            {media.kind === "image" && (
              <label>
                Image description
                <input
                  required
                  value={media.alt}
                  onChange={(e) =>
                    changeMedia(i, { ...media, alt: e.target.value })
                  }
                />
              </label>
            )}
            <label>
              Caption
              <input
                value={media.caption ?? ""}
                onChange={(e) =>
                  changeMedia(i, {
                    ...media,
                    caption: e.target.value || undefined,
                  })
                }
              />
            </label>
            <div className="studio-tools">
              <button
                type="button"
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                Move up
              </button>
              <button
                type="button"
                disabled={i === project.gallery.length - 1}
                onClick={() => move(i, 1)}
              >
                Move down
              </button>
              <button
                type="button"
                onClick={() =>
                  update(
                    "gallery",
                    project.gallery.filter((_, j) => j !== i),
                  )
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        <h2>Links</h2>
        {(
          [
            ["live", "Live demo"],
            ["github", "GitHub"],
            ["external", "Prototype or external link"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type="url"
              value={project.links?.[key] ?? ""}
              onChange={(e) =>
                update("links", {
                  ...project.links,
                  [key]: e.target.value || undefined,
                })
              }
            />
          </label>
        ))}
        <h2>Catalog settings</h2>
        <label className="studio-check">
          <input
            type="checkbox"
            checked={project.featured}
            onChange={(e) => update("featured", e.target.checked)}
          />
          Feature on homepage
        </label>
        <div className="studio-columns">
          <label>
            Featured order (lowest first)
            <input
              type="number"
              min="0"
              step="1"
              value={project.featuredOrder ?? ""}
              onChange={(e) =>
                update(
                  "featuredOrder",
                  e.target.value ? Number(e.target.value) : undefined,
                )
              }
            />
          </label>
          <label>
            Visibility
            <select
              value={project.publication}
              onChange={(e) =>
                update("publication", e.target.value as Project["publication"])
              }
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
        <div className="studio-tools">
          <button
            type="button"
            className="quiet"
            onClick={() => setPreview(!preview)}
            aria-expanded={preview}
          >
            {preview ? "Hide preview" : "Preview project"}
          </button>
          <button type="submit">
            {project.publication === "draft" ? "Save draft" : "Publish project"}
          </button>
        </div>
      </fieldset>
      <p role="status">{notice}</p>
      {preview && (
        <section className="studio-preview">
          <h2>Catalog preview</h2>
          <CatalogCard
            project={{
              ...project,
              role: roleText
                .split(",")
                .map((role) => role.trim())
                .filter(Boolean),
            }}
            preview
          />
          <h2>Project preview</h2>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          {project.gallery.map((m, i) => (
            <figure key={i}>
              {m.kind === "image" ? (
                <Image
                  src={m.src}
                  alt={m.alt}
                  unoptimized
                  width={m.width}
                  height={m.height}
                />
              ) : m.kind === "youtube" ? (
                <iframe
                  src={
                    "https://www.youtube-nocookie.com/embed/" +
                    youtubeVideoId(m.url)
                  }
                  title={m.caption || "Clip " + (i + 1)}
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <video
                  controls
                  preload="none"
                  poster={m.poster.src}
                  src={m.src}
                >
                  {m.captionsSrc && (
                    <track kind="captions" src={m.captionsSrc} default />
                  )}
                </video>
              )}
              {m.caption && <figcaption>{m.caption}</figcaption>}
            </figure>
          ))}
        </section>
      )}
    </form>
  );
}
