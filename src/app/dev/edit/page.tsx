import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getEditorProject } from "@/lib/editor-store";
import { isOwner } from "@/lib/editor-session";
import { projectSchema } from "@/lib/project-schema";
import { ProjectEditor } from "./project-editor";
import "../studio.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Edit project",
  robots: { index: false, follow: false },
};

export default async function Edit({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; new?: string }>;
}) {
  if (!(await isOwner())) redirect("/dev");
  const query = await searchParams;
  const entry = query.slug ? getEditorProject(query.slug) : undefined;
  if (!entry && !query.new) notFound();
  const project =
    entry?.project ??
    projectSchema.parse({
      slug: "new-project",
      title: "Untitled project",
      type: "showcase",
      categories: [],
      todos: [{ field: "publication", note: "Draft in progress." }],
    });
  return (
    <section className="studio">
      <Link href="/dev" className="studio-back">
        All projects
      </Link>
      <h1>{entry ? "Edit project" : "Add project"}</h1>
      <ProjectEditor
        key={entry?.project.slug ?? "new"}
        initial={project}
        revision={entry?.revision ?? null}
      />
    </section>
  );
}
