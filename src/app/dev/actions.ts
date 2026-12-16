"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import {
  endSession,
  loginOwner,
  saveEditorProject,
  sessionSeconds,
} from "@/lib/editor-store";
import { isOwner, sessionCookie } from "@/lib/editor-session";
import type { Project } from "@/lib/project-schema";

export async function signIn(form: FormData) {
  const token = loginOwner(String(form.get("password") || ""));
  if (!token) redirect("/dev?signin=failed");
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionSeconds,
  });
  redirect("/dev");
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) endSession(token);
  jar.delete(sessionCookie);
  redirect("/dev");
}

export async function saveProject(project: Project, revision: number | null) {
  if (!(await isOwner()))
    return { error: "Your session has expired. Sign in to save changes." };
  try {
    const nextRevision = saveEditorProject(project, revision);
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/work/" + project.slug);
    revalidatePath("/sitemap.xml");
    revalidatePath("/dev");
    return { revision: nextRevision };
  } catch (error) {
    if (error instanceof ZodError)
      return {
        error: error.issues
          .map((issue) => issue.path.join(".") + ": " + issue.message)
          .join(" "),
      };
    return {
      error:
        error instanceof Error ? error.message : "Changes could not be saved.",
    };
  }
}
