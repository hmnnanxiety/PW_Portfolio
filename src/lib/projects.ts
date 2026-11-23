import "server-only";
import { listEditorProjects } from "@/lib/editor-store";
import { createProjectRepository } from "@/lib/project-repository";

const repository = () =>
  createProjectRepository(listEditorProjects().map(({ project }) => project));
export const getProjects = () => repository().list();
export const getProjectBySlug = (slug: string) => repository().bySlug(slug);
export const getFeaturedProjects = () => repository().featured();
export const getPublishedProjects = getProjects;
