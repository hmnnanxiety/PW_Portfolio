export const categories = [
  { id: "software", label: "Software Engineering" },
  { id: "frontend", label: "Frontend" },
  { id: "data-science", label: "Data Science" },
  { id: "ai-ml", label: "AI/ML" },
  { id: "ui-ux", label: "UI/UX" },
  { id: "motion", label: "Motion" },
  { id: "photography", label: "Photography" },
  { id: "design", label: "Graphic Design" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];
export const categoryIds = categories.map(({ id }) => id) as [
  CategoryId,
  ...CategoryId[],
];

type Group = { id: string; label: string; categories: readonly CategoryId[] };
export const catalogGroups: Group[] = [
  {
    id: "engineering",
    label: "Software Engineering",
    categories: ["software", "frontend"],
  },
  {
    id: "data-science",
    label: "Data Science",
    categories: ["data-science", "ai-ml"],
  },
  { id: "ui-ux", label: "UI/UX", categories: ["ui-ux"] },
  {
    id: "motion-media",
    label: "Motion & Media",
    categories: ["motion", "photography", "design"],
  },
];

export const filterGroups: Group[] = [
  ...catalogGroups,
  {
    id: "visual",
    label: "Visual",
    categories: ["photography", "motion", "design", "ui-ux"],
  },
];
export const catalogFilters: Group[] = [
  { id: "all", label: "All", categories: [] },
  ...catalogGroups,
];
export const filters: Group[] = [
  catalogFilters[0],
  ...filterGroups,
  ...categories
    .filter((item) => !filterGroups.some((group) => group.id === item.id))
    .map((category) => ({ ...category, categories: [category.id] })),
];
export const categoryLabel = (id: CategoryId) =>
  categories.find((category) => category.id === id)!.label;
