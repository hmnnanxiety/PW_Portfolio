import "server-only";
import type { MDXContent } from "mdx/types";

// Explicit loaders work with both bundlers and keep MDX in the server bundle.
// Register a loader here when adding a project body.
export const projectBodies: Partial<
  Record<string, () => Promise<{ default: MDXContent }>>
> = {
  "pionir-permadani-2025": () => import("./pionir-permadani-2025.mdx"),
  "pionir-permadani-2026": () => import("./pionir-permadani-2026.mdx"),
  orca: () => import("./orca.mdx"),
  "rag-chatbot": () => import("./rag-chatbot.mdx"),
};
