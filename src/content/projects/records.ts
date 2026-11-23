import type { ProjectInput } from "@/lib/project-schema";

// Candidates supplied by the owner. No dates, responsibilities, or outcomes inferred.
// Categories are provisional browsing assignments until the owner reviews the content.
export const projectRecords: ProjectInput[] = [
  {
    slug: "komododo",
    title: "Komododo",
    type: "showcase",
    year: 2025,
    publication: "published",
    contentReviewed: true,
    summary:
      "An Indonesian-language guide to Komodo National Park, with island photography, trekking highlights, and travel FAQs.",
    categories: ["software", "frontend"],
    role: ["Web developer"],
    tools: ["HTML", "CSS", "GitHub Pages"],
    featured: true,
    featuredOrder: 0,
    cover: {
      kind: "image",
      src: "/images/hero-engineering.webp",
      alt: "Komododo project cover with the islands and bays of Komodo National Park",
      width: 1080,
      height: 720,
    },
    links: {
      live: "https://hmnnanxiety.github.io/PROJECTPPW2025/",
      github: "https://github.com/hmnnanxiety/PROJECTPPW2025",
    },
  },
  {
    slug: "idmc-interface",
    title: "IDMC Chat Interface",
    type: "showcase",
    year: 2026,
    publication: "published",
    contentReviewed: true,
    summary:
      "A Figma-based chat interface for exploring Yogyakarta’s public data. The same React components power a browser extension and a standalone web app. The published frontend is ready for a chat service to be connected.",
    categories: ["ui-ux", "frontend"],
    role: ["Frontend developer"],
    tools: ["React", "TypeScript", "Figma", "WXT"],
    featured: true,
    featuredOrder: 1,
    cover: {
      kind: "image",
      src: "/images/hero-design.webp",
      alt: "IDMC interface study showing its red palette, typography, and chat composer",
      width: 1080,
      height: 720,
    },
    links: { github: "https://github.com/hmnnanxiety/idmc-chatbot" },
  },
  {
    slug: "jogja-chart-catalog",
    title: "Jogja Chart Catalog",
    type: "showcase",
    year: 2026,
    publication: "published",
    contentReviewed: true,
    summary:
      "A Python data pipeline that indexes public dashboards from Yogyakarta’s IDMC portal. A local SQLite catalog lets applications find a chart and request its latest data.",
    categories: ["data-science"],
    role: ["Data pipeline developer"],
    tools: ["Python", "SQLite", "Apache Superset"],
    featured: true,
    featuredOrder: 2,
    cover: {
      kind: "image",
      src: "/images/chart-catalog.webp",
      alt: "Illustration of dashboard data flowing into a shared chart catalog",
      width: 1080,
      height: 720,
    },
    links: { github: "https://github.com/hmnnanxiety/chatbotscraping-pmld" },
  },
  {
    featured: true,
    slug: "pionir-permadani-2025",
    title: "PIONIR PERMADANI 2025",
    type: "case-study",

    publication: "draft",
    contentReviewed: true,

    summary:
      "Media production and editing for PIONIR PERMADANI 2025, covering motion graphics, VFX, recap videos, after movie production, and 3D mascot animation.",

    year: 2025,
    highlights: {
      brief: "Event media for UGM Vocational School’s student orientation.",
      contribution:
        "Coordinated the editing team and worked on motion graphics, VFX, event videos, and 3D mascot animation.",
      takeaway:
        "Built hands-on production skills alongside an early faculty-level leadership experience.",
    },
    status: "completed",

    categories: ["motion", "design"],

    tags: [
      "Motion Design",
      "Video Editing",
      "VFX",
      "3D Animation",
      "Event Media",
    ],

    role: [
      "Subcoordinator",
      "Design, Decoration, and Documentation",
      "Editing",
    ],

    tools: [
      "Adobe After Effects",
      "Adobe Premiere Pro",
      "DaVinci Resolve",
      "Blender",
    ],

    featuredOrder: 1,
    todos: [
      {
        field: "publication",
        note: "Confirm readiness to publish this project.",
      },
    ],
  },
  {
    featured: true,
    slug: "pionir-permadani-2026",
    title: "PIONIR PERMADANI 2026",
    type: "case-study",

    publication: "published",
    contentReviewed: true,

    summary:
      "Returning as Subcoordinator for the editing team, leading media production across motion graphics, VFX, video bumpers, event recaps, after movie production, and 3D mascot animation.",

    year: 2026,
    highlights: {
      brief:
        "Motion and video production for UGM Vocational School’s student orientation.",
      contribution:
        "Returned as editing Subcoordinator: coordinated workloads, reviewed outputs, and contributed to motion, VFX, video, and 3D animation.",
      takeaway:
        "Strengthened creative direction, team coordination, and the ability to balance leadership with hands-on production.",
    },
    status: "completed",

    categories: ["motion", "design"],

    tags: [
      "Motion Design",
      "Video Editing",
      "VFX",
      "3D Animation",
      "Event Media",
      "Creative Leadership",
    ],

    role: [
      "Subcoordinator",
      "Design, Decoration, and Documentation",
      "Editing",
    ],

    tools: [
      "Adobe After Effects",
      "Adobe Premiere Pro",
      "DaVinci Resolve",
      "Blender",
    ],

    cover: {
      kind: "image",
      src: "/images/hero-motion.webp",
      alt: "PIONIR PERMADANI 2026 project cover",
      width: 1080,
      height: 720,
    },

    featuredOrder: 0,

    gallery: [
      {
        kind: "youtube",
        url: "https://www.youtube.com/watch?v=4f3hqfUZLBg",
        caption: "TARIAN SELEBRASI PIONIR PERMADANI 2026",
      },
      {
        kind: "youtube",
        url: "https://www.youtube.com/watch?v=ccOJAMO6BrI",
        caption: "RILIS TEMA PIONIR PERMADANI 2026",
      },
      {
        kind: "youtube",
        url: "https://www.youtube.com/watch?v=dYp4XBNo4lM",
        caption: "SELAMAT DATANG VOKASI MUDA 2026",
      },
      {
        kind: "youtube",
        url: "https://www.youtube.com/watch?v=C44SSxImXxY",
        caption: "ADDITIONAL CONTENT PIONIR PERMADANI 2026",
      },
    ],
  },
  {
    featured: true,
    slug: "orca",
    title: "ORCA",
    type: "case-study",
    categories: ["software"],
    featuredOrder: 3,
    todos: [
      {
        field: "content",
        note: "Confirm title, categories, year, scope, individual contribution, tools, narrative, results, and media for the ORCA robotics candidate.",
      },
    ],
  },
  {
    featured: true,
    slug: "rag-chatbot",
    title: "RAG chatbot",
    type: "case-study",
    categories: ["frontend", "ai-ml"],
    featuredOrder: 4,
    todos: [
      {
        field: "content",
        note: "Confirm title, categories, project status, dates, contribution, architecture, tools, results, links, and media.",
      },
    ],
  },
];
