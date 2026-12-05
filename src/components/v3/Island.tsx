"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Download,
  Mail,
  Pause,
  Play,
  Search,
  X,
} from "lucide-react";
import {
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { worlds, type ProgressItem } from "@/lib/progressContent";
import Atlas from "./Atlas";
import "./Island.css";

type IslandMode = "rest" | "nav" | "search" | "contact";
type SearchResult = { worldId: string; item: ProgressItem; href: string };

const email = "nileshkowe27@gmail.com";

function labelFromPath(pathname: string) {
  if (pathname.startsWith("/projects/")) return "Project / case study";
  if (pathname === "/projects") return "Project archive";
  if (pathname === "/about") return "About";
  if (pathname === "/contact") return "Contact";
  if (pathname === "/lab") return "Lab";
  return "Home";
}

export default function Island() {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<IslandMode>("rest");
  const [query, setQuery] = useState("");
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const islandRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const atlasTriggerRef = useRef<HTMLButtonElement>(null);

  const searchResults = useMemo<SearchResult[]>(() => {
    const term = query.trim().toLowerCase();
    const matches = worlds.flatMap((world) =>
      world.items
        .filter((item) => !term || [world.title, world.description, item.title, item.description ?? "", ...(item.tags ?? [])]
          .some((value) => value.toLowerCase().includes(term)))
        .map((item) => ({
          worldId: world.id,
          item,
          href: item.kind === "project" ? item.href ?? ("/projects/" + item.id) : "/?atlas=" + world.id + "&item=" + item.id,
        })),
    );
    return (term ? matches : matches.slice(0, 7)).slice(0, 7);
  }, [query]);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.round((window.scrollY / maxScroll) * 100) : 0);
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
    const readAtlasUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setAtlasOpen(params.has("atlas") || params.has("project"));
    };
    readAtlasUrl();
    window.addEventListener("popstate", readAtlasUrl);
    window.addEventListener("atlas:open", readAtlasUrl);
    return () => {
      window.removeEventListener("popstate", readAtlasUrl);
      window.removeEventListener("atlas:open", readAtlasUrl);
    };
  }, [pathname]);

  useEffect(() => {
    const onGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuery("");
        setMode("search");
      }
    };
    document.addEventListener("keydown", onGlobalKey);
    return () => document.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    if (mode === "rest") return;
    const onOutsidePointer = (event: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(event.target as Node)) setMode("rest");
    };
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMode("rest");
      triggerRef.current?.focus();
    };
    const onFocusOutside = (event: FocusEvent) => {
      if (islandRef.current && !islandRef.current.contains(event.target as Node)) setMode("rest");
    };
    document.addEventListener("pointerdown", onOutsidePointer);
    document.addEventListener("keydown", onEscape);
    document.addEventListener("focusin", onFocusOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutsidePointer);
      document.removeEventListener("keydown", onEscape);
      document.removeEventListener("focusin", onFocusOutside);
    };
  }, [mode]);

  useEffect(() => {
    if (mode === "rest") return;
    if (mode === "search") {
      searchRef.current?.focus();
      return;
    }
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
  }, [mode]);

  const closePanel = () => {
    setMode("rest");
    triggerRef.current?.focus();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2300);
    } catch {
      window.location.href = "mailto:" + email;
    }
  };

  const openAtlas = (target = "overview", projectId?: string) => {
    const currentUrl = new URL(window.location.href);
    const atlasQuery = new URLSearchParams();
    atlasQuery.set("atlas", target);
    if (projectId) atlasQuery.set("project", projectId);
    if (currentUrl.pathname !== "/") {
      router.push("/?" + atlasQuery.toString(), { scroll: false });
    } else {
      currentUrl.search = atlasQuery.toString();
      window.history.pushState({ atlasRoot: true }, "", currentUrl.pathname + currentUrl.search + currentUrl.hash);
      window.dispatchEvent(new Event("atlas:open"));
    }
    setMode("rest");
    setAtlasOpen(true);
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const match = searchResults[0];
    if (match) router.push(match.href);
    else router.push("/projects");
    closePanel();
  };

  const closeAtlas = () => {
    setAtlasOpen(false);
    atlasTriggerRef.current?.focus();
  };

  return (
    <>
      <header
        ref={islandRef}
        className="v3-island"
        data-open={mode !== "rest"}
        data-hovered={isHovered}
        data-paused={isMarqueePaused}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="v3-island__bar">
          <Link className="v3-island__brand" href="/" aria-label="Nilesh Kowe, home" onClick={closePanel}>
            <span className="v3-island__mark"><Image src="/brand/nk-mark-inverse.svg" alt="" width={36} height={36} priority /></span>
            <span className="v3-island__name">Nilesh Kowe<span>In progress / 2026</span></span>
          </Link>

          <motion.div
            layout
            transition={reduceMotion ? { duration: 0.01 } : { type: "spring", stiffness: 285, damping: 27, mass: 0.82 }}
            className="v3-island__capsule"
          >
            <button
              ref={triggerRef}
              type="button"
              className="v3-island__trigger"
              onClick={() => setMode((current) => current === "rest" ? "nav" : "rest")}
              aria-label={mode === "rest" ? "Open navigation" : "Close navigation"}
              aria-expanded={mode !== "rest"}
            >
              <span className="v3-island__trigger-dot" />
              <span className="v3-island__trigger-copy">
                <span className="v3-island__trigger-kicker">{mode === "rest" ? "INDEX / 2026" : mode.toUpperCase()}</span>
                <span className="v3-island__trigger-title">{mode === "rest" ? labelFromPath(pathname) : "Explore the portfolio"}</span>
              </span>
              <span className="v3-island__trigger-icon" aria-hidden="true">{mode === "rest" ? <ArrowDownRight /> : <X />}</span>
            </button>

            <button className="v3-island__progress" type="button" onClick={() => openAtlas()} aria-label={"Open Atlas. Page progress " + scrollProgress + " percent."}>
              <span style={{ width: scrollProgress + "%" }} />
            </button>

            <motion.div
              ref={panelRef}
              className="v3-island__panel"
              aria-hidden={mode === "rest"}
              inert={mode === "rest"}
              initial={false}
              animate={{ height: mode === "rest" ? 0 : "auto", opacity: mode === "rest" ? 0 : 1 }}
              transition={reduceMotion ? { duration: 0.01 } : { height: { type: "spring", stiffness: 260, damping: 29 }, opacity: { duration: 0.16 } }}
            >
              {mode === "nav" && (
                <div className="v3-island__nav-content">
                  <p className="v3-island__eyebrow">SIX WORLDS <span>— ONE PRACTICE</span></p>
                  <nav className="v3-island__nav-grid" aria-label="Six portfolio worlds">
                    <svg className="v3-island__constellation-lines" viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M100 46 300 46 500 46M100 46 100 137M300 46 300 137M500 46 500 137M100 137 300 137 500 137" />
                    </svg>
                    {worlds.map((world, index) => (
                      <button
                        key={world.id}
                        type="button"
                        data-world={world.id}
                        onClick={() => openAtlas(world.id)}
                        aria-label={"Open the " + world.title + " world in Atlas"}
                      >
                        <span className="v3-island__world-number">0{index + 1}</span>
                        <span className="v3-island__world-name"><i />{world.title}</span>
                        <small>{world.items.length} entries</small>
                        <ArrowUpRight aria-hidden="true" />
                      </button>
                    ))}
                  </nav>
                  <div className="v3-island__quick-actions">
                    <button ref={atlasTriggerRef} type="button" onClick={() => openAtlas()}><Compass aria-hidden="true" /> Overview <ArrowUpRight aria-hidden="true" /></button>
                    <button type="button" onClick={() => { setQuery(""); setMode("search"); }}><Search aria-hidden="true" /> Search <kbd>⌘ K</kbd></button>
                    <button type="button" onClick={() => setMode("contact")}><Mail aria-hidden="true" /> Contact</button>
                    <Link href="/projects" onClick={closePanel}><ArrowUpRight aria-hidden="true" /> Archive</Link>
                    <Link href="/lab" onClick={closePanel}>Lab <ArrowUpRight aria-hidden="true" /></Link>
                    <a href="/documents/NILESH_CV_26.pdf" target="_blank" rel="noreferrer"><Download aria-hidden="true" /> Résumé</a>
                  </div>
                </div>
              )}

              {mode === "search" && (
                <div className="v3-island__search-content">
                  <form className="v3-island__search-form" role="search" onSubmit={submitSearch}>
                    <Search aria-hidden="true" />
                    <input
                      ref={searchRef}
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.stopPropagation();
                          closePanel();
                        }
                      }}
                      placeholder="Search projects, tools, career…"
                      aria-label="Search the portfolio"
                    />
                    <kbd>↵</kbd>
                  </form>
                  <p className="v3-island__eyebrow">{query ? searchResults.length + " RESULTS" : "SEARCH THE SIX WORLDS"}</p>
                  <div className="v3-island__results" aria-live="polite">
                    {searchResults.map((result) => (
                      <Link key={result.item.kind + "-" + result.item.id} href={result.href} onClick={closePanel}>
                        <span><b>{result.item.title}</b><small>{worlds.find((world) => world.id === result.worldId)?.title} · {result.item.kind}</small></span><ArrowUpRight aria-hidden="true" />
                      </Link>
                    ))}
                    {searchResults.length === 0 && <p>No matches. Try a technology, project, or role.</p>}
                  </div>
                </div>
              )}

              {mode === "contact" && (
                <div className="v3-island__contact-content">
                  <div><p className="v3-island__eyebrow">START A CONVERSATION</p><h2>Make something useful<span>.</span></h2></div>
                  <div className="v3-island__contact-actions">
                    <a href={"mailto:" + email}><Mail aria-hidden="true" /><span>{email}</span><ArrowUpRight aria-hidden="true" /></a>
                    <button type="button" onClick={copyEmail} aria-live="polite">{emailCopied ? <Check aria-hidden="true" /> : <span aria-hidden="true">⧉</span>}{emailCopied ? "Copied to clipboard" : "Copy email"}</button>
                    <Link href="/contact" onClick={closePanel}>Open contact page <ArrowRight aria-hidden="true" /></Link>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>

          <button
            className="v3-island__ticker"
            type="button"
            onClick={() => setIsMarqueePaused((paused) => !paused)}
            aria-label={isMarqueePaused ? "Resume ticker" : "Pause ticker"}
            aria-pressed={isMarqueePaused}
          >
            <span className="v3-island__ticker-track">
              <span>INTELLIGENCE&nbsp; / &nbsp;BUILDING&nbsp; / &nbsp;EXPERIMENTS&nbsp; / &nbsp;CREATIVITY&nbsp; / &nbsp;VENTURES&nbsp; / &nbsp;JOURNEY&nbsp; / &nbsp;</span>
              <span>INTELLIGENCE&nbsp; / &nbsp;BUILDING&nbsp; / &nbsp;EXPERIMENTS&nbsp; / &nbsp;CREATIVITY&nbsp; / &nbsp;VENTURES&nbsp; / &nbsp;JOURNEY&nbsp; / &nbsp;</span>
            </span>
            <span className="v3-island__ticker-toggle" aria-hidden="true">{isMarqueePaused ? <Play /> : <Pause />}</span>
          </button>
        </div>
      </header>

      <Atlas open={atlasOpen} onClose={closeAtlas} />
    </>
  );
}
