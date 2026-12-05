import {
  career,
  education,
  profile,
  projects,
  workTopics,
  type ProjectDeliveryType,
} from "./studioContent";
import type { ProjectStatus } from "./projectsData";

export type ProgressWorldId =
  | "intelligence"
  | "building"
  | "experiments"
  | "creativity"
  | "ventures"
  | "journey";

export type ProgressItemKind = "project" | "topic" | "career" | "venture" | "education";

export interface ProgressItem {
  id: string;
  title: string;
  description?: string;
  period?: string;
  tags?: string[];
  href?: string;
  kind: ProgressItemKind;
  /** Present only for items that are in the verified project catalogue. */
  projectStatus?: ProjectStatus;
  /** Keeps concepts, research, tools and simulations distinct from deployments. */
  deliveryType?: ProjectDeliveryType;
  image?: string;
  category?: string;
  /** Used only when the source explicitly names an exploration or venture stage. */
  stage?: "exploration" | "founded" | "launched";
}

export interface ProgressWorld {
  id: ProgressWorldId;
  title: string;
  eyebrow?: string;
  description: string;
  accent?: string;
  period?: string;
  items: ProgressItem[];
}

const projectById = new Map(projects.map((project) => [project.id, project]));

function projectItem(id: string): ProgressItem {
  const project = projectById.get(id);
  if (!project) throw new Error(`Unknown progress project: ${id}`);

  const deliveryLabel: Record<ProjectDeliveryType, string> = {
    application: "Application",
    research: "Research",
    prototype: "Prototype / concept",
    tooling: "Tooling",
    simulation: "Simulation",
  };

  return {
    id: project.id,
    title: project.title,
    description: project.summary,
    period: project.year,
    tags: [deliveryLabel[project.deliveryType], ...project.technologies.slice(0, 3)],
    href: `/projects/${project.id}`,
    kind: "project",
    projectStatus: project.status,
    deliveryType: project.deliveryType,
    image: project.image,
    category: project.category,
  };
}

function topicItem(label: string, domain: string): ProgressItem {
  return {
    id: `topic-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`,
    title: label,
    tags: [domain],
    kind: "topic",
  };
}

function catalogueTopicItem(label: string): ProgressItem {
  const topic = workTopics.find((item) => item.label === label);
  if (!topic) throw new Error(`Unknown supplied work topic: ${label}`);
  return topicItem(topic.label, topic.domain);
}

const journeyItems: ProgressItem[] = career.map((entry) => ({
  id: entry.id,
  title: entry.role,
  description: entry.description,
  period: entry.period,
  tags: [entry.organization, entry.location],
  kind: "career",
}));

const educationItem: ProgressItem = {
  id: "education-computer-engineering",
  title: education.qualification,
  description: `${education.institution} · ${education.university}`,
  period: education.period,
  tags: [education.location, `CGPA ${education.result}`],
  kind: "education",
};

const ventureItems: ProgressItem[] = [
  {
    id: "autoops-agency",
    title: "AutoOps Agency",
    description: "Founded an automation and web development agency serving small businesses and healthcare providers.",
    period: "Dec 2024 — Present",
    tags: ["Founder", "Automation", "Web development"],
    kind: "venture",
    stage: "founded",
  },
  {
    id: "clinic-management-web-application",
    title: "Clinic management web application",
    description: "A web application for appointment booking, patient records and automated communication workflows.",
    tags: ["React.js", "Node.js", "FastAPI", "n8n", "REST APIs", "Cloud deployment"],
    kind: "venture",
    stage: "launched",
  },
  {
    id: "product-business-exploration",
    title: "Product/business exploration",
    tags: ["Product", "Business"],
    kind: "venture",
    stage: "exploration",
  },
];

/**
 * Six editorial worlds for the portfolio Atlas. Project items always point back
 * to their existing case-study route. Topic-only items intentionally carry no
 * date or delivery status; their labels are all the source material provides.
 */
export const worlds: ProgressWorld[] = [
  {
    id: "intelligence",
    title: "Intelligence",
    eyebrow: "AI systems & agents",
    description: "AI systems, information extraction and workflows for making sense of data.",
    accent: "#5271ff",
    items: [
      projectItem("tma-histology-app"),
      projectItem("wsi-cytology-pipeline"),
      projectItem("dga-detection"),
      projectItem("flywheel-fault-ai"),
      projectItem("streamlit-image-compare"),
      catalogueTopicItem("NBC bearing OCR"),
      catalogueTopicItem("Mistral document AI"),
      topicItem("AI Project Orchestrator", "Intelligence"),
      topicItem("NixHive", "Intelligence"),
      topicItem("Hermes Agent experiments", "Intelligence"),
      topicItem("Codex/MCP workflow", "Intelligence"),
    ],
  },
  {
    id: "building",
    title: "Building",
    eyebrow: "Products & engineering",
    description: "Applications, image systems and inspection work, including named professional records.",
    accent: "#5271ff",
    items: [
      projectItem("iamrit-platform"),
      projectItem("oral-cytology-viewer"),
      projectItem("icmr-wsi-pipeline"),
      projectItem("ohif-orthanc-integration"),
      projectItem("qupath-scripting"),
      projectItem("startup-website"),
      projectItem("arduino-flask-wheel-demo"),
      catalogueTopicItem("LG industrial inspection"),
      catalogueTopicItem("Rotary counting"),
      catalogueTopicItem("XY gantry/microscopy stitching"),
      catalogueTopicItem("Line-scan conveyor inspection"),
      catalogueTopicItem("Advantech industrial I/O"),
      topicItem("JobPilot", "Building"),
      topicItem("CardFlow", "Building"),
      topicItem("Camshaft", "Professional records"),
      topicItem("burr inspection", "Professional records"),
    ],
  },
  {
    id: "experiments",
    title: "Experiments",
    eyebrow: "Research & concepts",
    description: "Research, controlled simulations and concepts, with their stage kept explicit.",
    accent: "#5271ff",
    items: [
      projectItem("dga-detection"),
      projectItem("flywheel-fault-ai"),
      projectItem("caldera-red-team"),
      projectItem("ohif-orthanc-integration"),
      projectItem("revit-chatbot-llm"),
      topicItem("algorithmic trading systems", "Experiments"),
      topicItem("lab", "Experiments"),
    ],
  },
  {
    id: "creativity",
    title: "Creativity",
    eyebrow: "Generative media & content",
    description: "Creative output and interactive visual tools, with ideas kept distinct from launched work.",
    accent: "#5271ff",
    items: [
      projectItem("oral-cytology-viewer"),
      projectItem("streamlit-image-compare"),
      projectItem("microscopy-stitching"),
      projectItem("startup-website"),
      projectItem("arduino-flask-wheel-demo"),
      projectItem("revit-chatbot-llm"),
      topicItem("AI music", "Creativity"),
      topicItem("AI-assisted content", "Creativity"),
    ],
  },
  {
    id: "ventures",
    title: "Ventures",
    eyebrow: "Independent work",
    description: "Product and business exploration alongside ventures and products with confirmed stages.",
    accent: "#5271ff",
    items: [
      ...ventureItems,
      catalogueTopicItem("Clinic management"),
      catalogueTopicItem("AI orchestration"),
    ],
  },
  {
    id: "journey",
    title: "Journey",
    eyebrow: "Experience & education",
    description: "Education and professional experience, with the dates and roles kept together.",
    accent: "#5271ff",
    items: [...journeyItems, educationItem],
  },
];

export const progressProfile = {
  name: profile.name,
  statement: "A growing map of software, experiments, creative practice, and ventures.",
};

/** Flat, searchable index for menus and keyboard search. */
export const progressItems: ProgressItem[] = Array.from(
  new Map(worlds.flatMap((world) => world.items).map((item) => [item.id, item])).values(),
);

/** Project IDs from the verified catalogue, useful for coverage checks and filters. */
export const projectIdsInWorlds: string[] = Array.from(
  new Set(progressItems.filter((item) => item.kind === "project").map((item) => item.id)),
);
