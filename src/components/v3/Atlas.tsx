"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers3,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { worlds as defaultWorlds, type ProgressItem, type ProgressWorld } from "@/lib/progressContent";
import { projects } from "@/lib/studioContent";
import "./Atlas.css";

type AtlasRoute = {
  open: boolean;
  worldId: string | null;
  projectId: string | null;
  itemId: string | null;
  panX: number;
  panY: number;
  zoom: number;
};

type AtlasProps = {
  open: boolean;
  onClose: () => void;
  initialTarget?: string;
  worlds?: ProgressWorld[];
};

type FilterKind = "all" | ProgressItem["kind"];
type ViewMode = "map" | "list";

const positions = [
  { x: 18, y: 28 },
  { x: 43, y: 18 },
  { x: 75, y: 31 },
  { x: 24, y: 70 },
  { x: 54, y: 78 },
  { x: 82, y: 65 },
];

const blankRoute: AtlasRoute = {
  open: false,
  worldId: null,
  projectId: null,
  itemId: null,
  panX: 0,
  panY: 0,
  zoom: 1,
};

function readRoute(worlds: ProgressWorld[]): AtlasRoute {
  if (typeof window === "undefined") return blankRoute;
  const params = new URLSearchParams(window.location.search);
  const atlas = params.get("atlas");
  const projectId = params.get("project");
  const itemId = params.get("item");
  const atlasWorld = worlds.find((world) => world.id === atlas);
  const projectWorld = projectId
    ? worlds.find((world) => world.items.some((item) => item.id === projectId))
    : undefined;
  const parsedPan = (params.get("pan") ?? "0,0").split(",").map(Number);
  return {
    open: Boolean(atlas || projectId),
    worldId: atlasWorld?.id ?? projectWorld?.id ?? null,
    projectId,
    itemId,
    panX: Number.isFinite(parsedPan[0]) ? parsedPan[0] : 0,
    panY: Number.isFinite(parsedPan[1]) ? parsedPan[1] : 0,
    zoom: Math.max(0.72, Math.min(1.65, Number(params.get("zoom")) || 1)),
  };
}

function urlWithoutAtlas() {
  const url = new URL(window.location.href);
  url.searchParams.delete("atlas");
  url.searchParams.delete("project");
  url.searchParams.delete("item");
  url.searchParams.delete("pan");
  url.searchParams.delete("zoom");
  return url.pathname + url.search + url.hash;
}

function kindLabel(kind: ProgressItem["kind"]) {
  const labels: Record<ProgressItem["kind"], string> = {
    project: "Case study",
    topic: "Work area",
    career: "Career",
    venture: "Venture",
    education: "Education",
  };
  return labels[kind];
}

function statusLabel(item: ProgressItem) {
  const values = [
    item.period,
    item.projectStatus?.replaceAll("-", " "),
    item.deliveryType?.replaceAll("-", " / "),
    item.stage,
  ].filter(Boolean);
  return values.join(" · ");
}

export default function Atlas({ open, onClose, initialTarget, worlds = defaultWorlds }: AtlasProps) {
  const [route, setRoute] = useState<AtlasRoute>(blankRoute);
  const [filter, setFilter] = useState<FilterKind>("all");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{ pointerX: number; pointerY: number; panX: number; panY: number } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const syncRoute = useCallback(() => {
    const next = readRoute(worlds);
    setRoute(next);
    if (!next.open) onCloseRef.current();
  }, [worlds]);

  useEffect(() => {
    if (!open) {
      setRoute(blankRoute);
      return;
    }
    let next = readRoute(worlds);
    if (!next.open) {
      const target = initialTarget || "overview";
      const url = new URL(window.location.href);
      url.pathname = "/";
      url.searchParams.set("atlas", target);
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      next = readRoute(worlds);
    }
    setRoute(next);
    document.body.dataset.atlasOpen = "true";
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    window.addEventListener("popstate", syncRoute);
    return () => {
      delete document.body.dataset.atlasOpen;
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("popstate", syncRoute);
    };
  }, [open, initialTarget, worlds, syncRoute]);

  const selectedWorld = worlds.find((world) => world.id === route.worldId) ?? null;
  const selectedProject = route.projectId
    ? projects.find((project) => project.id === route.projectId)
    : undefined;
  const selectedItem = selectedWorld?.items.find((item) => item.id === (route.projectId || route.itemId));
  const searchTerm = search.trim().toLowerCase();

  const visibleWorlds = useMemo(() => {
    return worlds.filter((world) => {
      const items = world.items.filter((item) => {
        const matchesKind = filter === "all" || item.kind === filter;
        const matchesSearch = !searchTerm || [
          world.title,
          world.description,
          item.title,
          item.description ?? "",
          ...(item.tags ?? []),
        ].some((value) => value.toLowerCase().includes(searchTerm));
        return matchesKind && matchesSearch;
      });
      return items.length > 0;
    });
  }, [worlds, filter, searchTerm]);

  const updateRouteInHistory = (worldId: string, projectId?: string, itemId?: string) => {
    const url = new URL(window.location.href);
    url.pathname = "/";
    url.searchParams.set("atlas", worldId);
    url.searchParams.delete("project");
    url.searchParams.delete("item");
    if (projectId) url.searchParams.set("project", projectId);
    if (itemId) url.searchParams.set("item", itemId);
    if (route.panX || route.panY) url.searchParams.set("pan", route.panX + "," + route.panY);
    else url.searchParams.delete("pan");
    if (route.zoom !== 1) url.searchParams.set("zoom", route.zoom.toFixed(2));
    else url.searchParams.delete("zoom");
    const state = window.history.state ?? {};
    const depth = Number(state.atlasDepth ?? 0) + 1;
    window.history.pushState({ ...state, atlasPortal: true, atlasDepth: depth }, "", url.pathname + url.search + url.hash);
    setRoute({ ...route, open: true, worldId, projectId: projectId ?? null, itemId: itemId ?? null });
  };

  const replaceViewportInUrl = (panX: number, panY: number, zoom: number) => {
    const url = new URL(window.location.href);
    if (panX || panY) url.searchParams.set("pan", Math.round(panX) + "," + Math.round(panY));
    else url.searchParams.delete("pan");
    if (Math.abs(zoom - 1) > 0.01) url.searchParams.set("zoom", zoom.toFixed(2));
    else url.searchParams.delete("zoom");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  };

  const setZoom = (value: number) => {
    const zoom = Math.max(0.72, Math.min(1.65, value));
    setRoute((current) => ({ ...current, zoom }));
    replaceViewportInUrl(route.panX, route.panY, zoom);
  };

  const closePortal = () => {
    const state = window.history.state ?? {};
    if (state.atlasPortal) {
      window.history.back();
      return;
    }
    const keepWorld = Boolean(route.projectId || route.itemId);
    const url = new URL(window.location.href);
    url.searchParams.set("atlas", keepWorld ? route.worldId ?? "overview" : "overview");
    url.searchParams.delete("project");
    url.searchParams.delete("item");
    window.history.replaceState(state, "", url.pathname + url.search + url.hash);
    setRoute((current) => ({ ...current, projectId: null, itemId: null, worldId: keepWorld ? current.worldId : null }));
  };

  const closeAtlas = () => {
    const state = window.history.state ?? {};
    if (state.atlasRoot) {
      window.history.go(-(Number(state.atlasDepth ?? 0) + 1));
      return;
    }
    window.history.replaceState({}, "", urlWithoutAtlas());
    setRoute(blankRoute);
    onCloseRef.current();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, a, input, select")) return;
    dragRef.current = { pointerX: event.clientX, pointerY: event.clientY, panX: route.panX, panY: route.panY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const panX = dragRef.current.panX + (event.clientX - dragRef.current.pointerX);
    const panY = dragRef.current.panY + (event.clientY - dragRef.current.pointerY);
    setRoute((current) => ({ ...current, panX, panY }));
    replaceViewportInUrl(panX, panY, route.zoom);
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    setZoom(route.zoom + (event.deltaY < 0 ? 0.08 : -0.08));
  };

  const handleMapKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 58 : 30;
    let panX = route.panX;
    let panY = route.panY;
    if (event.key === "ArrowLeft") panX += step;
    else if (event.key === "ArrowRight") panX -= step;
    else if (event.key === "ArrowUp") panY += step;
    else if (event.key === "ArrowDown") panY -= step;
    else return;
    event.preventDefault();
    setRoute((current) => ({ ...current, panX, panY }));
    replaceViewportInUrl(panX, panY, route.zoom);
  };

  const resetView = () => {
    setRoute((current) => ({ ...current, panX: 0, panY: 0, zoom: 1 }));
    replaceViewportInUrl(0, 0, 1);
  };

  const focusOverview = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("atlas", "overview");
    url.searchParams.delete("project");
    url.searchParams.delete("item");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    setRoute((current) => ({ ...current, worldId: null, projectId: null, itemId: null }));
  };

  const onDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (route.projectId || route.itemId || route.worldId) closePortal();
      else closeAtlas();
    }
    if (event.key !== "Tab" || !dialogRef.current) return;
    const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
      "button:not([disabled]), a[href], input:not([disabled]), [tabindex='0']",
    )).filter((element) => !element.closest("[aria-hidden='true']"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  const routeWorldId = selectedWorld?.id ?? (route.worldId && route.worldId !== "overview" ? route.worldId : null);
  const routeItem = selectedItem;
  const projectHref = selectedProject ? "/projects/" + selectedProject.id : undefined;
  const activeFilterLabel = filter === "all" ? "All" : kindLabel(filter);

  return (
    <div className="v3-atlas" data-view={viewMode} onKeyDown={onDialogKeyDown}>
      <div className="v3-atlas__dialog" role="dialog" aria-modal="true" aria-labelledby="v3-atlas-title" ref={dialogRef} tabIndex={-1}>
        <header className="v3-atlas__topbar">
          <div className="v3-atlas__wordmark">
            <span className="v3-atlas__reticle"><Layers3 aria-hidden="true" /></span>
            <span><small>PROGRESS / 01—06 WORLDS</small><strong id="v3-atlas-title">Field Atlas</strong></span>
          </div>
          <div className="v3-atlas__top-meta"><span>{activeFilterLabel.toUpperCase()} / {visibleWorlds.length} WORLDS</span><span>18° 31′ N / 73° 51′ E</span></div>
          <button className="v3-atlas__close" type="button" ref={closeButtonRef} onClick={closeAtlas} aria-label="Close Atlas">
            <span>Close Atlas</span><X aria-hidden="true" />
          </button>
        </header>

        <div className="v3-atlas__toolbar">
          <label className="v3-atlas__search">
            <span className="v3-atlas__search-mark" aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search worlds, ideas, tools…" aria-label="Search Atlas" />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear Atlas search"><X aria-hidden="true" /></button>}
          </label>
          <div className="v3-atlas__filters" role="group" aria-label="Filter worlds by record type">
            {(["all", "project", "topic", "career", "venture", "education"] as FilterKind[]).map((kind) => (
              <button key={kind} type="button" data-active={filter === kind} onClick={() => setFilter(kind)}>
                {kind === "all" ? "All" : kindLabel(kind)}
              </button>
            ))}
          </div>
          <div className="v3-atlas__view-toggle" role="group" aria-label="Atlas presentation">
            <button type="button" data-active={viewMode === "map"} onClick={() => setViewMode("map")}>Map</button>
            <button type="button" data-active={viewMode === "list"} onClick={() => setViewMode("list")}>List</button>
          </div>
        </div>

        <div className="v3-atlas__content">
          <section className="v3-atlas__field" aria-label="Pan and zoom Atlas field">
            {viewMode === "map" ? (
              <>
                <div className="v3-atlas__coordinates"><span>PERSONAL PRACTICE / 01—06 WORLDS</span><span>{Math.round(route.panX)}, {Math.round(route.panY)} / {Math.round(route.zoom * 100)}%</span></div>
                <div
                  ref={viewportRef}
                  className={"v3-atlas__viewport" + (isDragging ? " is-dragging" : "")}
                  tabIndex={0}
                  role="application"
                  aria-label="Atlas map. Drag to pan, use Control or Command plus scroll to zoom, or use arrow keys."
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerEnd}
                  onPointerCancel={handlePointerEnd}
                  onWheel={handleWheel}
                  onKeyDown={handleMapKeyDown}
                >
                  <div className="v3-atlas__map-art" style={{ transform: "translate(" + route.panX + "px, " + route.panY + "px) scale(" + route.zoom + ")" }}>
                    <button className="v3-atlas__origin" type="button" onClick={focusOverview} aria-label="Return to Atlas origin">
                      <span>FIELD / 00</span><strong>NK</strong><small>ORIGIN</small>
                    </button>
                    <svg className="v3-atlas__routes" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M180 170 C290 80 360 95 430 108 C560 125 640 185 750 186 C820 188 850 260 820 360 C785 470 650 490 540 468 C430 445 360 415 240 420 C170 424 180 260 180 170Z" />
                      <path d="M180 170 C230 290 240 360 240 420M430 108 C440 220 510 335 540 468M750 186 C675 275 615 370 540 468M430 108 C390 250 360 330 240 420" />
                    </svg>
                    {worlds.map((world, index) => {
                      const position = positions[index % positions.length];
                      const matchingCount = world.items.filter((item) => filter === "all" || item.kind === filter).filter((item) => {
                        if (!searchTerm) return true;
                        return [world.title, world.description, item.title, item.description ?? "", ...(item.tags ?? [])]
                          .some((value) => value.toLowerCase().includes(searchTerm));
                      }).length;
                      if (!matchingCount) return null;
                      return (
                        <button
                          className="v3-atlas__node"
                          key={world.id}
                          type="button"
                          style={{ left: position.x + "%", top: position.y + "%", "--world-accent": world.accent ?? "#5267ff" } as React.CSSProperties}
                          onClick={() => updateRouteInHistory(world.id)}
                          aria-label={"Open " + world.title + ", " + matchingCount + " entries"}
                        >
                          <span className="v3-atlas__node-kicker">0{index + 1} / {String(matchingCount).padStart(2, "0")} RECORDS</span>
                          <strong>{world.title}</strong>
                          <span className="v3-atlas__node-dot" />
                          <span className="v3-atlas__node-line" />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="v3-atlas__map-controls" role="group" aria-label="Map controls">
                  <button type="button" onClick={() => setZoom(route.zoom - 0.1)} aria-label="Zoom out"><Minus aria-hidden="true" /></button>
                  <span>{Math.round(route.zoom * 100)}%</span>
                  <button type="button" onClick={() => setZoom(route.zoom + 0.1)} aria-label="Zoom in"><Plus aria-hidden="true" /></button>
                  <button type="button" onClick={resetView} aria-label="Reset pan and zoom"><RotateCcw aria-hidden="true" /></button>
                </div>
                <p className="v3-atlas__hint">DRAG TO PAN <span>·</span> ⌘ / CTRL + SCROLL TO ZOOM <span>·</span> ARROW KEYS TO MOVE</p>
              </>
            ) : (
              <div className="v3-atlas__list" aria-label="Accessible Atlas list">
                {visibleWorlds.map((world, index) => (
                  <article className="v3-atlas__list-world" key={world.id}>
                    <button type="button" className="v3-atlas__list-head" onClick={() => updateRouteInHistory(world.id)}>
                      <span>0{index + 1}</span><strong>{world.title}</strong><small>{world.items.length} records</small><ArrowUpRight aria-hidden="true" />
                    </button>
                    <p>{world.description}</p>
                    <div className="v3-atlas__list-items">
                      {world.items
                        .filter((item) => filter === "all" || item.kind === filter)
                        .filter((item) => !searchTerm || [world.title, item.title, item.description ?? "", ...(item.tags ?? [])].some((value) => value.toLowerCase().includes(searchTerm)))
                        .slice(0, 4)
                        .map((item) => (
                          <button key={item.id} type="button" onClick={() => updateRouteInHistory(world.id, item.kind === "project" ? item.id : undefined, item.kind === "project" ? undefined : item.id)}>
                            <span>{item.title}</span><small>{kindLabel(item.kind)}</small>
                          </button>
                        ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {routeWorldId && selectedWorld && (
            <aside className="v3-atlas__portal" aria-label={selectedWorld.title + " world portal"}>
              <div className="v3-atlas__portal-topline">
                <span>WORLD / {String(worlds.findIndex((world) => world.id === selectedWorld.id) + 1).padStart(2, "0")}</span>
                <button type="button" onClick={closePortal} aria-label="Back to Atlas field"><ArrowDownLeft aria-hidden="true" /></button>
              </div>

              {selectedProject ? (
                <div className="v3-atlas__project-portal">
                  <p className="v3-atlas__portal-kicker">{selectedProject.eyebrow} <span>· {selectedProject.year}</span></p>
                  <h2>{selectedProject.title}</h2>
                  {selectedProject.image && (
                    <div className="v3-atlas__project-image">
                      <Image src={selectedProject.image} alt="" width={760} height={440} sizes="(max-width: 900px) 80vw, 34vw" />
                    </div>
                  )}
                  <p className="v3-atlas__project-summary">{selectedProject.summary}</p>
                  <div className="v3-atlas__project-tags">{selectedProject.technologies.slice(0, 5).map((technology) => <span key={technology}>{technology}</span>)}</div>
                  <Link className="v3-atlas__project-open" href={projectHref ?? ("/projects/" + selectedProject.id)} onClick={onClose}>Open case study <ArrowUpRight aria-hidden="true" /></Link>
                  <button className="v3-atlas__back-world" type="button" onClick={closePortal}><ArrowLeft aria-hidden="true" /> Back to {selectedWorld.title}</button>
                </div>
              ) : routeItem ? (
                <div className="v3-atlas__item-portal">
                  <p className="v3-atlas__portal-kicker">{kindLabel(routeItem.kind).toUpperCase()} {statusLabel(routeItem) && "· " + statusLabel(routeItem)}</p>
                  <h2>{routeItem.title}</h2>
                  {routeItem.description && <p>{routeItem.description}</p>}
                  {routeItem.tags && <div className="v3-atlas__project-tags">{routeItem.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
                  {routeItem.kind === "project" && <Link className="v3-atlas__project-open" href={routeItem.href ?? ("/projects/" + routeItem.id)} onClick={onClose}>Open case study <ArrowUpRight aria-hidden="true" /></Link>}
                </div>
              ) : (
                <div className="v3-atlas__world-portal">
                  <p className="v3-atlas__portal-kicker">A WORLD OF WORK <span>· {selectedWorld.period ?? "IN PROGRESS"}</span></p>
                  <h2>{selectedWorld.title}<i>.</i></h2>
                  <p className="v3-atlas__world-description">{selectedWorld.description}</p>
                  <div className="v3-atlas__portal-items">
                    {selectedWorld.items.map((item) => (
                      item.kind === "project" ? (
                        <button key={item.id} type="button" onClick={() => updateRouteInHistory(selectedWorld.id, item.id)}>
                          <span><small>{kindLabel(item.kind)}{statusLabel(item) && " · " + statusLabel(item)}</small><strong>{item.title}</strong>{item.description && <em>{item.description}</em>}</span><ArrowRight aria-hidden="true" />
                        </button>
                      ) : (
                        <button key={item.id} type="button" onClick={() => updateRouteInHistory(selectedWorld.id, undefined, item.id)}>
                          <span><small>{kindLabel(item.kind)}{statusLabel(item) && " · " + statusLabel(item)}</small><strong>{item.title}</strong>{item.description && <em>{item.description}</em>}</span><ArrowRight aria-hidden="true" />
                        </button>
                      )
                    ))}
                  </div>
                  {selectedWorld.id === "experiments" && <Link className="v3-atlas__lab-link" href="/lab" onClick={onClose}>Step into the lab <ArrowUpRight aria-hidden="true" /></Link>}
                </div>
              )}
            </aside>
          )}
        </div>

        <footer className="v3-atlas__footer">
          <span>FIELD ATLAS / {worlds.length} WORLDS / {visibleWorlds.reduce((count, world) => count + world.items.length, 0)} RECORDS</span>
          <button type="button" onClick={closeAtlas}>RETURN TO THE WORK <X aria-hidden="true" /></button>
        </footer>
      </div>
    </div>
  );
}
