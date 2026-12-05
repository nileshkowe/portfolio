"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { projects, workTopicGroups } from "@/lib/studioContent";
import WorkVisual from "./WorkVisual";
import "./Work.css";

function categoryLabel(category: string) {
  const labels: Record<string, string> = {
    fullstack: "Full stack",
    frontend: "Interface",
    ai: "AI / ML",
    tool: "Tools",
  };
  return labels[category] ?? category.replaceAll("-", " ");
}

function statusLabel(status: string) {
  return status.replaceAll("-", " ");
}

export default function WorkExplorer() {
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => Array.from(new Set(projects.map((project) => project.category))), []);
  const statuses = useMemo(() => Array.from(new Set(projects.map((project) => project.status))), []);
  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = category === "all" || project.category === category;
      const matchesStatus = status === "all" || project.status === status;
      const searchable = [
        project.title,
        project.eyebrow,
        project.description,
        project.summary,
        project.category,
        project.year,
        ...project.technologies,
      ].filter(Boolean).join(" ").toLowerCase();
      return matchesCategory && matchesStatus && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, query, status]);

  const visibleTopicGroups = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return workTopicGroups.map((group) => ({
      ...group,
      topics: group.topics.filter((topic) => !normalizedQuery || `${topic.label} ${topic.domain}`.toLowerCase().includes(normalizedQuery)),
    })).filter((group) => group.topics.length > 0);
  }, [query]);

  function resetFilters() {
    setCategory("all");
    setStatus("all");
    setQuery("");
  }

  return (
    <section className="studio-explorer" id="projects" aria-labelledby="projects-title">
      <div className="studio-explorer__inner">
        <div className="studio-explorer__topline">
          <Link href="/?atlas=overview" className="studio-explorer__back">← SPATIAL ATLAS</Link>
          <span>PROJECT INDEX / {String(projects.length).padStart(2, "0")}</span>
        </div>

        <header className="studio-explorer__intro">
          <p className="studio-kicker"><span>THE ARCHIVE</span><span>2019 — 2025</span></p>
          <h1 id="projects-title">Things made<br /><em>to matter.</em></h1>
          <div className="studio-explorer__intro-bottom">
            <p>Digital pathology, applied machine learning, research infrastructure, and the small tools that make complex work easier.</p>
            <span className="studio-explorer__count"><strong>{String(filteredProjects.length).padStart(2, "0")}</strong> / {String(projects.length).padStart(2, "0")} PROJECTS</span>
          </div>
        </header>

        <section className="studio-explorer__filters" aria-label="Filter projects">
          <div className="studio-explorer__search-wrap">
            <Search aria-hidden="true" />
            <label className="sr-only" htmlFor="project-search">Search projects and technologies</label>
            <input id="project-search" type="search" placeholder="Search projects, tools, ideas…" value={query} onChange={(event) => setQuery(event.target.value)} />
            {query && <button className="studio-explorer__clear" onClick={() => setQuery("")} aria-label="Clear search"><X aria-hidden="true" /></button>}
          </div>
          <div className="studio-explorer__filter-groups">
            <div className="studio-explorer__filter-set" aria-label="Filter by discipline">
              <span className="studio-explorer__filter-caption">DISCIPLINE</span>
              <button className={category === "all" ? "is-active" : ""} onClick={() => setCategory("all")} aria-pressed={category === "all"}>All</button>
              {categories.map((item) => <button key={item} className={category === item ? "is-active" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{categoryLabel(item)}</button>)}
            </div>
            <div className="studio-explorer__filter-set" aria-label="Filter by status">
              <span className="studio-explorer__filter-caption">STATUS</span>
              <button className={status === "all" ? "is-active" : ""} onClick={() => setStatus("all")} aria-pressed={status === "all"}>Any</button>
              {statuses.map((item) => <button key={item} className={status === item ? "is-active" : ""} onClick={() => setStatus(item)} aria-pressed={status === item}>{statusLabel(item)}</button>)}
            </div>
          </div>
          <div className="studio-explorer__result-line" aria-live="polite"><span>{filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"} found{visibleTopicGroups.length > 0 ? ` · ${visibleTopicGroups.reduce((count, group) => count + group.topics.length, 0)} work areas` : ""}</span><span>FILTERS / {category === "all" ? "ALL DISCIPLINES" : categoryLabel(category).toUpperCase()} · {status === "all" ? "ANY STATUS" : statusLabel(status).toUpperCase()}</span></div>
        </section>

        {filteredProjects.length > 0 ? (
          <div className="studio-explorer__grid">
            {filteredProjects.map((project, index) => (
              <article className="studio-project-card" key={project.id}>
                <Link href={`/projects/${project.id}`} className="studio-project-card__main" aria-label={`Read case study: ${project.title}`}>
                  <div className="studio-project-card__visual"><WorkVisual project={project} /></div>
                  <div className="studio-project-card__copy">
                    <div className="studio-project-card__meta"><span>{String(index + 1).padStart(2, "0")} / {categoryLabel(project.category)}</span><span>{project.year}</span></div>
                    <h2>{project.title}</h2>
                    <p>{project.summary || project.description}</p>
                    <div className="studio-project-card__tags" aria-label="Technologies">
                      {project.technologies.slice(0, 3).map((technology) => <span key={technology}>{technology}</span>)}
                      {project.technologies.length > 3 && <span>+{project.technologies.length - 3}</span>}
                    </div>
                    <span className="studio-project-card__case-link">Read case study <ArrowUpRight aria-hidden="true" /></span>
                  </div>
                </Link>
                {(project.liveLink || project.sourceLink) && (
                  <div className="studio-project-card__external">
                    {project.liveLink && <a href={project.liveLink} target="_blank" rel="noreferrer">Live <ArrowUpRight aria-hidden="true" /></a>}
                    {project.sourceLink && <a href={project.sourceLink} target="_blank" rel="noreferrer">Source <ArrowUpRight aria-hidden="true" /></a>}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="studio-explorer__empty">
            <span>NO MATCHES</span>
            <h2>Nothing in this corner yet.</h2>
            <p>Try another discipline, status, or search term.</p>
            <button className="studio-button studio-button--dark" onClick={resetFilters}>Reset filters <X aria-hidden="true" /></button>
          </div>
        )}

        {visibleTopicGroups.length > 0 && (
          <section className="studio-explorer__topics" aria-labelledby="work-areas-title">
            <div className="studio-explorer__topics-heading">
              <p className="studio-kicker"><span>BEYOND THE ARCHIVE</span><span>AREAS OF WORK</span></p>
              <h2 id="work-areas-title">Other work<br /><em>in motion.</em></h2>
              <p>Additional areas of focus from current and past work. These are topic notes, not separate case studies.</p>
            </div>
            <div className="studio-explorer__topics-groups">
              {visibleTopicGroups.map((group) => (
                <div className="studio-explorer__topic-group" key={group.domain}>
                  <h3>{group.domain}</h3>
                  <div>{group.topics.map((topic) => <span key={topic.label}>{topic.label}</span>)}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="studio-explorer__footer">
          <span>END OF INDEX / NILESH KOWE</span>
          <Link href="/contact">Have a project in mind? <ArrowUpRight aria-hidden="true" /></Link>
        </footer>
      </div>
    </section>
  );
}
