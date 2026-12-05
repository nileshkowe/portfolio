import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/studioContent";
import WorkVisual from "@/components/studio/WorkVisual";
import "@/components/studio/Work.css";

type PageProps = { params: Promise<{ slug: string }> };

function categoryLabel(category: string) {
  const labels: Record<string, string> = {
    fullstack: "Full stack",
    frontend: "Interface",
    ai: "AI / ML",
    tool: "Tools",
  };
  return labels[category] ?? category.replaceAll("-", " ");
}

function findProject(slug: string) {
  return projects.find((project) => project.id === slug);
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary || project.description,
    alternates: { canonical: `/projects/${project.id}` },
    openGraph: {
      title: `${project.title} | Nilesh Kowe`,
      description: project.summary || project.description,
      images: [project.image],
    },
  };
}

export default async function ProjectCaseStudy({ params }: PageProps) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();

  const currentIndex = projects.findIndex((entry) => entry.id === project.id);
  const previousProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const narrative = [
    { title: "Challenge", text: project.challenge },
    { title: "Approach", text: project.approach },
    { title: "Outcome", text: project.outcome },
  ].filter((section) => section.text);

  return (
    <section className="studio-case">
      <div className="studio-case__inner">
        <nav className="studio-case__nav" aria-label="Case study navigation">
          <Link href="/projects"><ArrowLeft aria-hidden="true" /> All projects</Link>
          <span>CASE STUDY / {String(currentIndex + 1).padStart(2, "0")} OF {String(projects.length).padStart(2, "0")}</span>
        </nav>

        <section className="studio-case__hero" aria-labelledby="case-title">
          <div className="studio-case__hero-copy">
            <p className="studio-kicker"><span>{project.eyebrow}</span><span>{project.year}</span></p>
            <h1 id="case-title">{project.title}</h1>
            <p className="studio-case__dek">{project.summary || project.description}</p>
            <div className="studio-work__feature-meta">
              <span>{categoryLabel(project.category)}</span>
              <span>{project.status.replaceAll("-", " ")}</span>
              <span>{project.deliveryType}</span>
            </div>
            <div className="studio-case__links">
              {project.liveLink && <a className="studio-button studio-button--dark" href={project.liveLink} target="_blank" rel="noreferrer">Visit project <ArrowUpRight aria-hidden="true" /></a>}
              {project.sourceLink && <a href={project.sourceLink} target="_blank" rel="noreferrer">Source code <ArrowUpRight aria-hidden="true" /></a>}
            </div>
          </div>
          <figure className="studio-case__visual">
            <WorkVisual project={project} />
            <figcaption><span>TECH STACK / {project.technologies.length} TOOLS</span><span>{project.id.toUpperCase()}</span></figcaption>
          </figure>
        </section>

        <dl className="studio-case__facts">
          <div><dt>Discipline</dt><dd>{categoryLabel(project.category)}</dd></div>
          <div><dt>Year</dt><dd>{project.year}</dd></div>
          <div><dt>Delivery</dt><dd>{project.deliveryType}</dd></div>
          <div><dt>Status</dt><dd>{project.status.replaceAll("-", " ")}</dd></div>
        </dl>

        {narrative.length > 0 && (
          <section className="studio-case__story" aria-label="Project case study">
            <div className="studio-case__story-heading"><span>01 / CONTEXT</span>Notes from the work</div>
            <div className="studio-case__story-body">
              {narrative.map((section) => (
                <article className="studio-case__story-block" key={section.title}>
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="studio-case__stack" id="architecture" aria-labelledby="case-stack-title">
          <h2 id="case-stack-title">Tools &amp; materials</h2>
          <div className="studio-case__stack-list">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
        </section>

        <nav className="studio-case__more" aria-label="More case studies">
          <Link href={`/projects/${previousProject.id}`}><ArrowLeft aria-hidden="true" /><span>Previous<br />{previousProject.title}</span></Link>
          <Link href="/projects">Project index</Link>
          <Link href={`/projects/${nextProject.id}`}><span>Next<br />{nextProject.title}</span><ArrowRight aria-hidden="true" /></Link>
        </nav>
      </div>
    </section>
  );
}
