import { projectsData, type ProjectDataItem } from "./projectsData";

export type MissionTopicId =
  | "digital-pathology"
  | "industrial-vision"
  | "security-research"
  | "developer-tooling"
  | "web-systems";

export type ProjectDeliveryType = "application" | "research" | "prototype" | "tooling" | "simulation";

export interface MissionTopic {
  id: MissionTopicId;
  label: string;
  description: string;
}

export interface StudioProject extends ProjectDataItem {
  /** The editorial topic that connects this work to the rest of the portfolio. */
  missionTopic: MissionTopicId;
  /** A short contextual label shown with the project title. */
  eyebrow: string;
  /** Distinguishes delivered applications and tools from research or prototypes. */
  deliveryType: ProjectDeliveryType;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  links?: { live?: string; source?: string };
  /** Aliases kept for consumers using the original projectsData field names. */
  liveLink?: string;
  sourceLink?: string;
}

export const missionTopics: MissionTopic[] = [
  {
    id: "digital-pathology",
    label: "Digital pathology",
    description: "Whole-slide image review, annotation and processing workflows.",
  },
  {
    id: "industrial-vision",
    label: "Industrial vision",
    description: "Computer-vision workflows that connect cameras, inference and inspection.",
  },
  {
    id: "security-research",
    label: "Security research",
    description: "Detection research and controlled adversary-emulation exercises.",
  },
  {
    id: "developer-tooling",
    label: "Developer tooling",
    description: "Scripts and concepts for image handling and application workflows.",
  },
  {
    id: "web-systems",
    label: "Web systems",
    description: "User-facing software built around clear interfaces and connected services.",
  },
];

export interface WorkTopic {
  label: string;
  domain: string;
}

export interface WorkTopicGroup {
  domain: string;
  topics: WorkTopic[];
}

/** Additional work areas supplied for the portfolio. These are topic labels only. */
export const workTopicGroups: WorkTopicGroup[] = [
  {
    domain: "Industrial vision",
    topics: [
      { domain: "Industrial vision", label: "LG industrial inspection" },
      { domain: "Industrial vision", label: "NBC bearing OCR" },
      { domain: "Industrial vision", label: "Rotary counting" },
      { domain: "Industrial vision", label: "XY gantry/microscopy stitching" },
      { domain: "Industrial vision", label: "Line-scan conveyor inspection" },
      { domain: "Industrial vision", label: "Advantech industrial I/O" },
    ],
  },
  {
    domain: "Document intelligence",
    topics: [{ domain: "Document intelligence", label: "Mistral document AI" }],
  },
  {
    domain: "Software & automation",
    topics: [
      { domain: "Software & automation", label: "Clinic management" },
      { domain: "Software & automation", label: "AI orchestration" },
    ],
  },
];

/** Flat list for search, filters and compact displays. No delivery status is implied. */
export const workTopics: WorkTopic[] = workTopicGroups.flatMap((group) => group.topics);

type ProjectEditorial = Pick<
  StudioProject,
  "missionTopic" | "eyebrow" | "deliveryType" | "summary" | "challenge" | "approach" | "outcome"
>;

/**
 * Supporting notes are deliberately limited to the work described in the project
 * catalogue and résumé. In particular, a completed concept or prototype is not
 * presented as a production deployment.
 */
const projectEditorial: Record<ProjectDataItem["id"], ProjectEditorial> = {
  "tma-histology-app": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · Tata Memorial Hospital",
    deliveryType: "application",
    summary: "A full-stack tissue microarray analysis app for keypoint detection and histology review.",
    challenge: "Bring image review, model inference and annotations into one TMA workflow.",
    approach: "Built a React and TypeScript interface with a Flask backend, PyTorch inference, image processing, Konva annotations and SQLite storage.",
    outcome: "A web application for tissue microarray image analysis and review.",
  },
  "iamrit-platform": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · Research platform",
    deliveryType: "application",
    summary: "A digital pathology platform for medical image viewing, annotation and collaborative analysis.",
    challenge: "Support pathology and cytology teams with connected image-review and analysis workflows.",
    approach: "Developed platform features across a React and TypeScript frontend and Node.js and Python services.",
    outcome: "A digital pathology platform for healthcare research teams.",
  },
  "oral-cytology-viewer": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · Cytology",
    deliveryType: "application",
    summary: "An interactive viewer for oral cytology slides and annotations.",
    challenge: "Make large oral cytology images practical to inspect and annotate in a browser.",
    approach: "Used OpenSeadragon for image viewing and Konva.js for annotation interactions in a React and TypeScript interface.",
    outcome: "A browser-based oral cytology review tool.",
  },
  "wsi-cytology-pipeline": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · Image pipeline",
    deliveryType: "research",
    summary: "A whole-slide image processing pipeline for cytology analysis.",
    challenge: "Prepare large cytology slides for downstream analysis.",
    approach: "Built Python workflows for preprocessing, tiling and inference-ready outputs using PyTorch, OpenCV and NumPy.",
    outcome: "A processing pipeline that turns whole-slide images into analysis-ready data.",
  },
  "dga-detection": {
    missionTopic: "security-research",
    eyebrow: "Security research · Domain classification",
    deliveryType: "research",
    summary: "A study of transformer tokenizers and text features for detecting algorithmically generated domains.",
    challenge: "Identify malicious domain names while investigating false negatives from an LSTM baseline.",
    approach: "Compared GPT, BERT and BLOOM tokenization alongside entropy and token-length features.",
    outcome: "A comparative DGA-detection system; the catalogue does not claim a production deployment.",
  },
  "flywheel-fault-ai": {
    missionTopic: "industrial-vision",
    eyebrow: "Industrial vision · Collaborative project",
    deliveryType: "prototype",
    summary: "A collaborative flywheel inspection approach combining UNet segmentation and YOLO detection.",
    challenge: "Locate cracks, holes, chamfers and axle rings in industrial camera images.",
    approach: "Combined UNet segmentation and YOLO object detection with OpenCV-based image handling.",
    outcome: "A computer-vision inspection workflow for the listed flywheel defects; deployment is not specified.",
  },
  "streamlit-image-compare": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · Review tool",
    deliveryType: "tooling",
    summary: "A comparison tool for spotting blur, pen marks and tissue folds across tissue images.",
    challenge: "Make visual differences between tissue images easier to inspect.",
    approach: "Built a Streamlit interface with slider and blend overlays, backed by OpenCV and Pillow.",
    outcome: "An interactive image-comparison tool for tissue review.",
  },
  "microscopy-stitching": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · Image processing",
    deliveryType: "tooling",
    summary: "A pipeline for stitching microscope frames into larger slide images.",
    challenge: "Reconstruct a coherent image from a sequence of microscopy frames.",
    approach: "Used OpenCV, NumPy and scikit-image for frame alignment and blending.",
    outcome: "A frame-stitching pipeline for whole-slide image workflows.",
  },
  "caldera-red-team": {
    missionTopic: "security-research",
    eyebrow: "Security research · Adversary emulation",
    deliveryType: "simulation",
    summary: "A controlled MITRE Caldera exercise simulating Windows data exfiltration paths.",
    challenge: "Exercise blue-team validation against simulated exfiltration activity.",
    approach: "Used Caldera and PowerShell on Windows to simulate exfiltration to GitHub and Dropbox.",
    outcome: "A red-team simulation scenario for blue-team validation, not a deployed exfiltration product.",
  },
  "icmr-wsi-pipeline": {
    missionTopic: "digital-pathology",
    eyebrow: "Digital pathology · ICMR project",
    deliveryType: "research",
    summary: "A whole-slide image and annotation workflow for ROI creation and patch extraction.",
    challenge: "Manage slide images and doctor annotations as consistent regions and patches.",
    approach: "Handled QuPath annotations, square ROI creation, patch extraction and GeoJSON merging.",
    outcome: "A research image-processing workflow for slide regions and their annotation data.",
  },
  "ohif-orthanc-integration": {
    missionTopic: "digital-pathology",
    eyebrow: "Medical imaging · Integration research",
    deliveryType: "research",
    summary: "In-progress research into adding OHIF and Orthanc DICOM viewing to i-AMRIT.",
    challenge: "Explore how radiology viewing could fit alongside existing i-AMRIT workflows.",
    approach: "Investigating OHIF-based DICOM viewing backed by Orthanc for a React application.",
    outcome: "Integration research is in progress; this is not presented as a completed feature.",
  },
  "revit-chatbot-llm": {
    missionTopic: "developer-tooling",
    eyebrow: "Developer tooling · Concept",
    deliveryType: "prototype",
    summary: "A concept exploring voice-commanded Revit modeling with an LLM.",
    challenge: "Explore whether conversational commands could trigger Revit modeling actions.",
    approach: "Investigated pyRevit and RevitPythonShell as possible integration points for ChatGPT.",
    outcome: "A concept exploration that was not pursued further.",
  },
  "qupath-scripting": {
    missionTopic: "developer-tooling",
    eyebrow: "Developer tooling · QuPath and image formats",
    deliveryType: "tooling",
    summary: "Scripts for QuPath data exchange and whole-slide image format conversion.",
    challenge: "Move annotation data between formats and prepare slides for other viewing workflows.",
    approach: "Created GeoJSON and qpdata import/export scripts, MRXS-to-SVS conversion with VIPS/pyvips, and SVS-to-DZI conversion.",
    outcome: "A collection of image workflow scripts for QuPath and slide format conversion.",
  },
  "startup-website": {
    missionTopic: "web-systems",
    eyebrow: "Web systems · Company website",
    deliveryType: "application",
    summary: "A responsive company website built from scratch with React and TypeScript.",
    challenge: "Create a modern company site with a reusable interface structure.",
    approach: "Built with React, TypeScript, Vite and Tailwind CSS.",
    outcome: "A responsive company website; the source catalogue does not specify a public URL.",
  },
  "arduino-flask-wheel-demo": {
    missionTopic: "industrial-vision",
    eyebrow: "Industrial vision · Demonstration system",
    deliveryType: "prototype",
    summary: "A rotating-wheel demo that captures four plates and runs a model on each image.",
    challenge: "Coordinate image capture and model inference across a rotating, multi-plate setup.",
    approach: "Connected a React/Vite interface and Flask backend to an Arduino-driven wheel, with OpenCV image capture and inference overlays.",
    outcome: "A working demonstration system for sequential plate capture and model inference.",
  },
};

export const projects: StudioProject[] = projectsData.map((project) => {
  const editorial = projectEditorial[project.id];
  const links = {
    ...(project.liveLink ? { live: project.liveLink } : {}),
    ...(project.sourceLink ? { source: project.sourceLink } : {}),
  };

  return {
    ...project,
    ...editorial,
    links: Object.keys(links).length ? links : undefined,
    summary: editorial.summary,
  };
});

export const profile = {
  name: "Nilesh Kowe",
  title: "AI/ML Engineer",
  location: "Pune, Maharashtra, India",
  focus: "Computer vision, medical imaging and applied software systems",
  introduction:
    "I build computer-vision and software systems around real image workflows, from medical slide review to industrial inspection and automation.",
  detail:
    "My work spans model development, image processing, APIs and the interfaces that bring these pieces together. I am interested in making the whole workflow useful, not stopping at a model that runs in isolation.",
};

export interface CareerEntry {
  id: string;
  organization: string;
  role: string;
  location: string;
  period: string;
  current?: boolean;
  description: string;
  highlights: string[];
}

export const career: CareerEntry[] = [
  {
    id: "pixonate-ai-ml-engineer",
    organization: "Pixonate Labs",
    role: "AI/ML Engineer",
    location: "Pune, Maharashtra",
    period: "Oct 2024 — Present",
    current: true,
    description:
      "Building computer-vision and software systems across medical imaging, quality inspection and workflow automation.",
    highlights: [
      "Developed medical-image analysis workflows for research and pathology teams.",
      "Built OCR and vision systems for pharmaceutical packaging and manufacturing inspection.",
      "Connected inference services with web applications, streaming inputs and automated data workflows.",
    ],
  },
  {
    id: "pixonate-ml-intern",
    organization: "Pixonate Labs",
    role: "Machine Learning Development Intern",
    location: "Pune, Maharashtra",
    period: "Mar 2024 — Sep 2024",
    description:
      "Worked on medical-imaging tools and whole-slide image workflows for pathology and cytology use cases.",
    highlights: [
      "Designed histology image analysis tools for oral cytology and tissue microarray applications.",
      "Contributed to i-AMRIT, a digital pathology platform for medical image viewing, annotation and collaborative analysis.",
      "Built whole-slide image processing workflows and evaluated OCR approaches for medical text extraction.",
    ],
  },
];

export const education = {
  qualification: "B.E. in Computer Engineering",
  institution: "D. Y. Patil College of Engineering",
  university: "Savitribai Phule Pune University",
  location: "Pune, Maharashtra",
  period: "July 2024",
  result: "8.32 / 10.00",
};
