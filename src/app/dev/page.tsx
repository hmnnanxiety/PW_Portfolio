import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { listEditorProjects } from "@/lib/editor-store";
import { isOwner } from "@/lib/editor-session";
import { signIn, signOut } from "./actions";
import "./studio.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Portfolio studio",
  robots: { index: false, follow: false },
};

export default async function Studio({
  searchParams,
}: {
  searchParams: Promise<{ signin?: string }>;
}) {
  if (!(await isOwner())) {
    const failed = (await searchParams).signin === "failed";
    return (
      <section className="studio studio-signin">
        <h1>Portfolio studio</h1>
        {process.env.PORTFOLIO_OWNER_PASSWORD ? (
          <form action={signIn}>
            <label>
              Owner password
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
            {failed && (
              <p role="alert">
                Sign-in failed. Check your password or try again in a minute.
              </p>
            )}
            <button>Sign in</button>
          </form>
        ) : (
          <p>Set PORTFOLIO_OWNER_PASSWORD on the server to enable sign-in.</p>
        )}
      </section>
    );
  }
  const projects = listEditorProjects().sort(
    (a, b) =>
      Number(b.project.featured) - Number(a.project.featured) ||
      (a.project.featuredOrder ?? Infinity) -
        (b.project.featuredOrder ?? Infinity),
  );
  return (
    <section className="studio">
      <header className="studio-heading">
        <h1>Portfolio studio</h1>
        <form action={signOut}>
          <button className="quiet">Sign out</button>
        </form>
      </header>
      <div className="studio-heading">
        <h2>Projects</h2>
        <Link className="studio-button" href="/dev/edit?new=1">
          Add project
        </Link>
      </div>
      <ul className="studio-projects">
        {projects.map(({ project }) => (
          <li key={project.slug}>
            <Link href={"/dev/edit?slug=" + encodeURIComponent(project.slug)}>
              {project.cover ? (
                <Image
                  src={project.cover.src}
                  alt=""
                  unoptimized
                  width={96}
                  height={60}
                />
              ) : (
                <span className="studio-monogram" aria-hidden="true">
                  {project.title.slice(0, 2)}
                </span>
              )}
              <span>
                <strong>{project.title}</strong>
                <small>
                  {project.publication === "draft" ? "Draft" : "Published"}
                  {project.featured ? " · Featured" : ""}
                </small>
              </span>
              <span className="studio-edit">Edit</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
