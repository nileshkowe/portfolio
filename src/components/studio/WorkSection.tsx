"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { projects } from "@/lib/studioContent";
import WorkVisual from "./WorkVisual";
import "./Work.css";

type Project = (typeof projects)[number];

function categoryLabel(category: string) {
  const labels: Record<string, string> = {
    fullstack: "Full stack",
    frontend: "Interface",
    ai: "AI / ML",
    tool: "Tools",
  };
  return labels[category] ?? category.replaceAll("-", " ");
}

function projectCategories(list: Project[]) {
  return Array.from(new Set(list.map((project) => project.category)));
}

export default function WorkSection() {
  const curated = useMemo(() => {
    const featured = projects.filter((project) => project.featured);
    const rest = projects.filter((project) => !project.featured);
    return [...featured, ...rest].slice(0, 9);
  }, []);
  const categories = useMemo(() => projectCategories(curated), [curated]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeId, setActiveId] = useState(curated[0]?.id ?? "");
  const [sheetOpen, setSheetOpen] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const drag = useRef({ pointerId: -1, startX: 0, startScroll: 0, moved: false });
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visibleProjects = useMemo(
    () => curated.filter((project) => activeCategory === "all" || project.category === activeCategory),
    [activeCategory, curated],
  );
  const activeProject = visibleProjects.find((project) => project.id === activeId) ?? visibleProjects[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (sheetOpen && !dialog.open) dialog.showModal();
    if (!sheetOpen && dialog.open) dialog.close();
  }, [sheetOpen]);

  function chooseCategory(category: string) {
    setActiveCategory(category);
    const nextProject = curated.find((project) => category === "all" || project.category === category);
    if (nextProject) setActiveId(nextProject.id);
  }

  function selectRelative(index: number) {
    const nextIndex = (index + visibleProjects.length) % visibleProjects.length;
    const next = visibleProjects[nextIndex];
    if (!next) return;
    setActiveId(next.id);
    cardRefs.current[nextIndex]?.focus();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardRefs.current[nextIndex]?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest", inline: "center" });
  }

  function handleRailPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      moved: false,
    };
  }

  function handleRailPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || drag.current.pointerId !== event.pointerId || !railRef.current) return;
    const distance = event.clientX - drag.current.startX;
    if (Math.abs(distance) > 5 && !drag.current.moved) {
      drag.current.moved = true;
      if (event.pointerType === "mouse") event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (drag.current.moved) railRef.current.scrollLeft = drag.current.startScroll - distance;
  }

  function handleRailPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    drag.current.pointerId = -1;
    if (drag.current.moved) window.setTimeout(() => { drag.current.moved = false; }, 0);
  }

  function handleCardKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectRelative(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectRelative(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectRelative(0);
    } else if (event.key === "End") {
      event.preventDefault();
      selectRelative(visibleProjects.length - 1);
    }
  }

  if (projects.length === 0) return null;

  return (
    <section className="studio-work" id="work" aria-labelledby="work-title">
      <div className="studio-work__inner">
        <div className="studio-work__intro">
          <div>
            <p className="studio-kicker"><span>02 / SELECTED WORK</span><span>PROJECTS · {String(projects.length).padStart(2, "0")}</span></p>
            <h2 id="work-title">Built for the<br className="studio-work__title-break" /> <em>real world.</em></h2>
          </div>
          <p className="studio-work__lede">A selection of tools, interfaces, and applied machine learning systems built around practical problems.</p>
        </div>

        <div className="studio-work__toolbar" aria-label="Filter selected projects">
          <button className={activeCategory === "all" ? "is-active" : ""} onClick={() => chooseCategory("all")} aria-pressed={activeCategory === "all"}>All selected</button>
          {categories.map((category) => (
            <button key={category} className={activeCategory === category ? "is-active" : ""} onClick={() => chooseCategory(category)} aria-pressed={activeCategory === category}>{categoryLabel(category)}</button>
          ))}
          <Link className="studio-work__all-link" href="/projects">All projects <ArrowUpRight aria-hidden="true" /></Link>
        </div>

        {activeProject ? (
          <>
            <div className="studio-work__split" id="work-project-panel" aria-live="polite">
              <div className="studio-work__artwork">
                <WorkVisual key={activeProject.id} project={activeProject} className="work-visual--reveal" />
                <span className="studio-work__art-caption"><span>FIELD NOTES</span><span>{String(visibleProjects.findIndex((project) => project.id === activeProject.id) + 1).padStart(2, "0")} / {String(visibleProjects.length).padStart(2, "0")}</span></span>
              </div>
              <div className="studio-work__feature-copy">
                <div className="studio-work__feature-meta">
                  <span>{categoryLabel(activeProject.category)}</span>
                  <span>{activeProject.year}</span>
                  {activeProject.deliveryType && <span>{activeProject.deliveryType}</span>}
                </div>
                <h3>{activeProject.title}</h3>
                <p className="studio-work__summary">{activeProject.summary || activeProject.description}</p>
                <div className="studio-work__tags" aria-label="Technologies">
                  {activeProject.technologies.slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}
                  {activeProject.technologies.length > 5 && <span>+{activeProject.technologies.length - 5}</span>}
                </div>
                <div className="studio-work__actions">
                  <Link href={`/projects/${activeProject.id}`} className="studio-button studio-button--dark">Read the case study <ArrowUpRight aria-hidden="true" /></Link>
                  {activeProject.liveLink && <a href={activeProject.liveLink} target="_blank" rel="noreferrer" className="studio-text-link">Live project <ArrowUpRight aria-hidden="true" /></a>}
                </div>
                <button className="studio-work__mobile-sheet-trigger" onClick={() => setSheetOpen(true)}>Open project notes <ArrowDownRight aria-hidden="true" /></button>
              </div>
            </div>

            <div className="studio-work__rail-heading">
              <span>Explore the selection</span>
              <span>Drag, swipe, or use ← →</span>
            </div>
            <div
              className="studio-work__rail"
              ref={railRef}
              role="tablist"
              aria-label="Selected projects"
              onPointerDown={handleRailPointerDown}
              onPointerMove={handleRailPointerMove}
              onPointerUp={handleRailPointerEnd}
              onPointerCancel={handleRailPointerEnd}
              onClickCapture={(event) => { if (drag.current.moved) { event.preventDefault(); event.stopPropagation(); } }}
            >
              {visibleProjects.map((project, index) => {
                const isSelected = project.id === activeProject.id;
                return (
                  <button
                    key={project.id}
                    ref={(element) => { cardRefs.current[index] = element; }}
                    className={`studio-work__rail-card ${isSelected ? "is-selected" : ""}`}
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls="work-project-panel"
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveId(project.id)}
                    onKeyDown={(event) => handleCardKeyDown(event, index)}
                  >
                    <span className="studio-work__rail-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="studio-work__rail-label">{project.title}</span>
                    <span className="studio-work__rail-category">{categoryLabel(project.category)}</span>
                    <ArrowRight className="studio-work__rail-arrow" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <div className="studio-work__rail-controls">
              <button type="button" aria-label="Previous project" onClick={() => selectRelative(visibleProjects.findIndex((project) => project.id === activeProject.id) - 1)}><ArrowLeft aria-hidden="true" /></button>
              <button type="button" aria-label="Next project" onClick={() => selectRelative(visibleProjects.findIndex((project) => project.id === activeProject.id) + 1)}><ArrowRight aria-hidden="true" /></button>
            </div>
          </>
        ) : (
          <p className="studio-work__empty">No selected projects in this discipline yet.</p>
        )}

        {activeProject && (
          <dialog
            ref={dialogRef}
            className="studio-work__sheet"
            aria-label={`${activeProject.title} project notes`}
            onClose={() => setSheetOpen(false)}
            onClick={(event) => { if (event.target === dialogRef.current) setSheetOpen(false); }}
          >
            <button className="studio-work__sheet-close" autoFocus aria-label="Close project notes" onClick={() => setSheetOpen(false)}><X aria-hidden="true" /></button>
            <p className="studio-kicker"><span>FIELD NOTES / {activeProject.year}</span><span>{categoryLabel(activeProject.category)}</span></p>
            <h3>{activeProject.title}</h3>
            <p>{activeProject.challenge || activeProject.summary || activeProject.description}</p>
            {activeProject.approach && <p>{activeProject.approach}</p>}
            {activeProject.outcome && <p>{activeProject.outcome}</p>}
            <Link href={`/projects/${activeProject.id}`} className="studio-button studio-button--dark" onClick={() => setSheetOpen(false)}>Open case study <ArrowUpRight aria-hidden="true" /></Link>
          </dialog>
        )}

        <div className="studio-work__footer-link"><Link href="/projects">Browse the project archive <ArrowUpRight aria-hidden="true" /></Link></div>
      </div>
      <span className="studio-work__side-index" aria-hidden="true">NK / 03</span>
    </section>
  );
}
