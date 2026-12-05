"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  Github,
  Linkedin,
  Mail,
  Pause,
  Play,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { career, projects, workTopics } from "@/lib/studioContent";
import "./Island.css";

type IslandMode = "rest" | "nav" | "projects" | "project" | "search" | "contact" | "feedback" | "progress";
type SectionId = "work" | "projects" | "lab" | "about" | "contact";

const sections: { id: SectionId; label: string; index: string }[] = [
  { id: "work", label: "Work", index: "01" },
  { id: "projects", label: "Projects", index: "02" },
  { id: "lab", label: "Lab", index: "03" },
  { id: "about", label: "About", index: "04" },
  { id: "contact", label: "Contact", index: "05" },
];

const email = "nileshkowe27@gmail.com";

function getSectionHref(id: SectionId, pathname: string) {
  if (id === "projects") return "/projects";
  return pathname === "/" ? `#${id}` : `/#${id}`;
}

export default function Island() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [mode, setMode] = useState<IslandMode>("rest");
  const [isHovered, setIsHovered] = useState(false);
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<SectionId>("work");
  const [isAtTop, setIsAtTop] = useState(true);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const islandRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const routeSlug = pathname.startsWith("/projects/") ? pathname.split("/")[2] : undefined;
  const currentProject = routeSlug ? projects.find((project) => project.id === routeSlug) : undefined;
  const currentProjectIndex = currentProject ? projects.findIndex((project) => project.id === currentProject.id) : -1;
  const previousProject = currentProjectIndex >= 0 ? projects[(currentProjectIndex - 1 + projects.length) % projects.length] : undefined;
  const nextProject = currentProjectIndex >= 0 ? projects[(currentProjectIndex + 1) % projects.length] : undefined;
  const featuredProjects = projects.filter((project) => project.featured).slice(0, 4);
  const filteredResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    const projectResults = projects
      .filter((project) => !term || [project.title, project.description, project.category, ...project.technologies]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term)))
      .map((project) => ({ kind: "project" as const, project }));
    const careerResults = career
      .filter((entry) => !term || [entry.role, entry.organization, entry.location, entry.period, entry.description, ...entry.highlights]
        .some((value) => value.toLowerCase().includes(term)))
      .map((entry) => ({ kind: "career" as const, entry }));
    const topicResults = workTopics
      .filter((topic) => !term || [topic.label, topic.domain].some((value) => value.toLowerCase().includes(term)))
      .map((topic) => ({ kind: "topic" as const, topic }));
    if (!term) return [...projectResults.slice(0, 3), ...careerResults.slice(0, 1), ...topicResults.slice(0, 1), ...projectResults.slice(3, 4)];
    return [...projectResults, ...careerResults, ...topicResults].slice(0, 6);
  }, [query]);

  useEffect(() => {
    setMode("rest");
    setQuery("");
  }, [pathname, currentProject]);

  useEffect(() => {
    const updateScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const nextProgress = scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 0;
      setProgress(Math.min(100, Math.max(0, nextProgress)));
      setIsAtTop(window.scrollY < 20);

      const marker = window.scrollY + Math.min(window.innerHeight * 0.35, 260);
      let current: SectionId = "work";
      sections.forEach(({ id }) => {
        const section = document.getElementById(id);
        if (section && section.offsetTop <= marker) current = id;
      });
      setActiveSection(current);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const onShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuery("");
        setMode("search");
      }
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, []);

  useEffect(() => {
    if (mode === "rest") return;
    const onPointerDown = (event: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(event.target as Node)) setMode("rest");
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setMode("rest");
        triggerRef.current?.focus();
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (islandRef.current && !islandRef.current.contains(event.target as Node)) setMode("rest");
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [mode]);

  useEffect(() => {
    if (mode === "rest") return;
    if (mode === "project") return;
    if (mode === "search") {
      searchRef.current?.focus();
      return;
    }
    const firstControl = panelRef.current?.querySelector<HTMLElement>("a, button");
    firstControl?.focus();
  }, [mode]);

  const changeMode = (next: IslandMode) => {
    setMode((current) => (current === next ? "rest" : next));
    if (next === "search") setQuery("");
  };

  const closePanel = () => {
    setMode("rest");
    triggerRef.current?.focus();
  };

  const navigateToSection = (event: ReactMouseEvent<HTMLAnchorElement>, id: SectionId) => {
    closePanel();
    if (id === "projects" || pathname !== "/" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    window.history.pushState(null, "", "#" + id);
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 118);
    window.scrollTo({ top, behavior: shouldReduceMotion ? "auto" : "smooth" });
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const firstResult = filteredResults[0];
    if (firstResult?.kind === "project") window.location.assign(`/projects/${firstResult.project.id}`);
    else if (firstResult?.kind === "career") window.location.assign(getSectionHref("about", pathname));
    else if (firstResult?.kind === "topic") window.location.assign(getSectionHref("lab", pathname));
    else window.location.assign("/projects");
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closePanel();
    }
  };

  const modeTitle: Record<Exclude<IslandMode, "rest">, string> = {
    nav: "Move around",
    projects: "Selected work",
    project: "Project in focus",
    search: "Find something",
    contact: "Start a conversation",
    feedback: "Send feedback",
    progress: "Page progress",
  };

  const visibleSection = pathname === "/"
    ? (isAtTop ? undefined : activeSection)
    : sections.find(({ id }) => pathname === "/" + id)?.id;
  const currentLabel = currentProject?.title
    ?? (visibleSection === "projects" ? "Project archive" : sections.find(({ id }) => id === visibleSection)?.label)
    ?? "Home";

  return (
    <header
      ref={islandRef}
      className="studio-island"
      data-open={mode !== "rest"}
      data-mode={mode}
      data-hovered={isHovered}
      data-marquee-paused={isMarqueePaused}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="studio-island__topbar">
        <Link className="studio-island__logo" href="/" aria-label="Nilesh Kowe, home" onClick={closePanel}>
          <Image src="/brand/nk-mark.svg" alt="" width={40} height={40} priority />
        </Link>

        <motion.div
          layout
          transition={shouldReduceMotion ? { duration: 0.01 } : { type: "spring", stiffness: 280, damping: 28, mass: 0.82 }}
          className="studio-island__shell"
        >
          <button
            ref={triggerRef}
            className="studio-island__capsule"
            type="button"
            onClick={() => setMode((current) => current === "rest" ? (currentProject ? "project" : "nav") : "rest")}
            aria-label={mode === "rest" ? "Open navigation" : "Close panel"}
            aria-expanded={mode !== "rest"}
          >
            <span className="studio-island__capsule-marker"><span /></span>
            <span className="studio-island__capsule-copy">
              <span className="studio-island__capsule-kicker">{mode === "rest" ? "NAVIGATION / 2026" : modeTitle[mode].toUpperCase()}</span>
              <span className="studio-island__capsule-title">{mode === "rest" ? currentLabel : "Explore the portfolio"}</span>
            </span>
            <span className="studio-island__capsule-affordance" aria-hidden="true">{mode === "rest" ? <ArrowDownRight /> : <X />}</span>
          </button>

          <button
            className="studio-island__progress-track"
            type="button"
            aria-label={`Scroll progress ${progress} percent. Open progress details.`}
            onClick={() => changeMode("progress")}
          >
            <span className="studio-island__progress-fill" style={{ width: `${progress}%` }} />
          </button>

          <motion.div
            ref={panelRef}
            className="studio-island__panel"
            aria-hidden={mode === "rest"}
            inert={mode === "rest"}
            aria-label={mode === "rest" ? undefined : modeTitle[mode]}
            initial={false}
            animate={{ height: mode === "rest" ? 0 : "auto", opacity: mode === "rest" ? 0 : 1 }}
            transition={shouldReduceMotion ? { duration: 0.01 } : { height: { type: "spring", stiffness: 260, damping: 29 }, opacity: { duration: 0.18 } }}
          >
          {mode === "nav" && (
            <div className="studio-island__nav-view">
              <p className="studio-island__eyebrow">INDEX <span>— 2026</span></p>
              <Link className="studio-island__nav-home" href="/" aria-current={pathname === "/" && !visibleSection ? "page" : undefined} onClick={closePanel}>
                <span><small>00</small> Home</span><ArrowUpRight aria-hidden="true" />
              </Link>
              <nav className="studio-island__nav-grid" aria-label="Main navigation">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    className="studio-island__nav-link"
                    data-active={visibleSection === section.id}
                    aria-current={visibleSection === section.id ? "location" : undefined}
                    href={getSectionHref(section.id, pathname)}
                    onClick={(event) => navigateToSection(event, section.id)}
                  >
                    <span className="studio-island__nav-number">{section.index}</span>
                    <span>{section.label}</span>
                    <ArrowRight aria-hidden="true" />
                  </a>
                ))}
              </nav>
              <div className="studio-island__panel-bottom">
                <span>Currently at <b>{currentLabel}</b></span>
                <span>SCROLL <b>{String(progress).padStart(2, "0")}%</b></span>
              </div>
              <div className="studio-island__spatial-actions" aria-label="Portfolio actions">
                <button type="button" onClick={() => changeMode("search")}><Search aria-hidden="true" /> Search</button>
                <button type="button" onClick={() => changeMode("contact")}><Mail aria-hidden="true" /> Contact</button>
                <button type="button" onClick={() => changeMode("feedback")}><CircleHelp aria-hidden="true" /> Feedback</button>
                <Link href="/projects" onClick={closePanel}><ArrowUpRight aria-hidden="true" /> Whole archive</Link>
                <a href="/documents/NILESH_CV_26.pdf" target="_blank" rel="noreferrer"><Download aria-hidden="true" /> Résumé</a>
              </div>
            </div>
          )}

          {mode === "projects" && (
            <div className="studio-island__projects-view">
              <div className="studio-island__view-heading">
                <div><p className="studio-island__eyebrow">A FEW RECENT THINGS</p><h2>Selected work<span>.</span></h2></div>
                <Link href="/projects" onClick={closePanel}>Whole archive <ArrowUpRight aria-hidden="true" /></Link>
              </div>
              <div className="studio-island__project-list">
                {featuredProjects.map((project, index) => (
                  <Link className="studio-island__project-link" href={`/projects/${project.id}`} key={project.id} onClick={closePanel}>
                    <span className="studio-island__project-index">0{index + 1}</span>
                    <span className="studio-island__project-copy"><b>{project.title}</b><small>{project.category} / {project.year}</small></span>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {mode === "project" && (
            <div className="studio-island__current-project">
              <p className="studio-island__eyebrow">CASE STUDY / {progress}% READ</p>
              <h2>{currentProject?.title ?? "A closer look"}<span>.</span></h2>
              <p>{currentProject?.description ?? "Explore the story, process, and outcome behind this piece of work."}</p>
              <div className="studio-island__project-actions">
                {previousProject && <Link href={`/projects/${previousProject.id}`} onClick={closePanel} aria-label={`Previous project: ${previousProject.title}`}><ArrowRight aria-hidden="true" className="studio-island__previous-icon" /> Previous</Link>}
                {currentProject && <Link href={`/projects/${currentProject.id}#architecture`} onClick={closePanel}>Architecture <ArrowUpRight aria-hidden="true" /></Link>}
                {nextProject && <Link href={`/projects/${nextProject.id}`} onClick={closePanel} aria-label={`Next project: ${nextProject.title}`}>Next <ArrowRight aria-hidden="true" /></Link>}
                <Link href="/projects" onClick={closePanel}>Archive <ArrowUpRight aria-hidden="true" /></Link>
                <button type="button" onClick={() => changeMode("nav")}>Site index</button>
              </div>
            </div>
          )}

          {mode === "search" && (
            <div className="studio-island__search-view">
              <form className="studio-island__search-form" onSubmit={submitSearch} role="search">
                <Search aria-hidden="true" />
                <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onSearchKeyDown} placeholder="Search projects, tools, ideas…" aria-label="Search projects" />
                <kbd>↵</kbd>
              </form>
              <p className="studio-island__eyebrow">{query ? `${filteredResults.length} MATCHES` : "PROJECTS · TECHNOLOGIES · CAREER"}</p>
              {filteredResults.length ? (
                <div className="studio-island__search-results">
                  {filteredResults.map((result, index) => (
                    result.kind === "project" ? (
                      <Link href={`/projects/${result.project.id}`} key={`project-${result.project.id}`} onClick={closePanel}>
                        <span><b>{result.project.title}</b><small>{result.project.category} · {result.project.year}</small></span><ArrowUpRight aria-hidden="true" />
                      </Link>
                    ) : result.kind === "career" ? (
                      <a href={getSectionHref("about", pathname)} key={`career-${result.entry.id}`} onClick={closePanel}>
                        <span><b>{result.entry.role} · {result.entry.organization}</b><small>Career · {result.entry.period}</small></span><ArrowUpRight aria-hidden="true" />
                      </a>
                    ) : (
                      <a href={getSectionHref("lab", pathname)} key={`topic-${index}`} onClick={closePanel}>
                        <span><b>{result.topic.label}</b><small>{result.topic.domain} · Work area</small></span><ArrowUpRight aria-hidden="true" />
                      </a>
                    )
                  ))}
                </div>
              ) : <p className="studio-island__empty">No matches yet. Try “AI”, “viewer”, or “React”.</p>}
            </div>
          )}

          {mode === "contact" && (
            <div className="studio-island__contact-view">
              <div className="studio-island__view-heading">
                <div><p className="studio-island__eyebrow">HAVE SOMETHING IN MIND?</p><h2>Let’s make it useful<span>.</span></h2></div>
                <div className="studio-island__contact-email-group">
                  <a className="studio-island__contact-email" href={"mailto:" + email}><Mail aria-hidden="true" /><span>{email}</span><ArrowUpRight aria-hidden="true" /></a>
                  <button className="studio-island__copy-email" type="button" onClick={copyEmail} aria-live="polite">
                    {emailCopied ? <Check aria-hidden="true" /> : <span aria-hidden="true">⧉</span>}{emailCopied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <div className="studio-island__contact-links">
                <a href="https://github.com/nileshkowe" target="_blank" rel="noreferrer"><Github aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" /></a>
                <a href="https://www.linkedin.com/in/nilesh-kowe-618735204/" target="_blank" rel="noreferrer"><Linkedin aria-hidden="true" /> LinkedIn <ArrowUpRight aria-hidden="true" /></a>
              </div>
            </div>
          )}

          {mode === "feedback" && (
            <div className="studio-island__feedback-view">
              <p className="studio-island__eyebrow">A LITTLE FEEDBACK GOES A LONG WAY</p>
              <h2>How’s the experience so far<span>?</span></h2>
              <div className="studio-island__feedback-options">
                <a href={`mailto:${email}?subject=Portfolio%20feedback&body=The%20experience%20is%20clear%20and%20easy.`}><span aria-hidden="true">↗</span> Clear and easy</a>
                <a href={`mailto:${email}?subject=Portfolio%20feedback&body=I%20found%20something%20that%20could%20be%20improved.`}><span aria-hidden="true">↘</span> Needs a tweak</a>
              </div>
              <p className="studio-island__feedback-note">Opens a prefilled email so the feedback reaches me.</p>
            </div>
          )}

          {mode === "progress" && (
            <div className="studio-island__progress-view">
              <div className="studio-island__progress-stat"><span className="studio-island__eyebrow">YOU’RE {progress}% THROUGH</span><strong>{String(progress).padStart(2, "0")}<small>%</small></strong></div>
              <div className="studio-island__progress-copy"><p>Current section</p><h2>{currentLabel}<span>.</span></h2><a href={visibleSection ? getSectionHref(visibleSection, pathname) : pathname} onClick={closePanel}>Jump to section <ArrowRight aria-hidden="true" /></a></div>
              <button className="studio-island__progress-close" type="button" onClick={closePanel} aria-label="Close progress details"><ChevronDown aria-hidden="true" /></button>
            </div>
          )}
          </motion.div>
        </motion.div>

        <button className="studio-island__ticker" type="button" aria-label={isMarqueePaused ? "Resume marquee" : "Pause marquee"} aria-pressed={isMarqueePaused} onClick={() => setIsMarqueePaused((paused) => !paused)}>
          <span className="studio-island__ticker-copy">
            <span>BUILDING USEFUL THINGS&nbsp; / &nbsp;AI + PRODUCT ENGINEERING&nbsp; / &nbsp;PUNE, INDIA&nbsp; / &nbsp;</span>
            <span>BUILDING USEFUL THINGS&nbsp; / &nbsp;AI + PRODUCT ENGINEERING&nbsp; / &nbsp;PUNE, INDIA&nbsp; / &nbsp;</span>
          </span>
          <span className="studio-island__ticker-control" aria-hidden="true">{isMarqueePaused ? <Play /> : <Pause />}</span>
        </button>
      </div>
    </header>
  );
}
