"use client";

import { Suspense, memo, useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent, MutableRefObject } from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { worlds } from "@/lib/progressContent";
import { FormSculpture, FormSculptureFallback } from "@/components/v3/FormSculpture";
import { IdentityMark, IdentityRibbon } from "@/components/v3/IdentityArt";
import "./ExperienceScene.css";

type SceneCanvasProps = {
  progressRef: MutableRefObject<number>;
  active: boolean;
  onReady: () => void;
};

const SceneCanvas = memo(function SceneCanvas({ progressRef, active, onReady }: SceneCanvasProps) {
  return (
    <Canvas
      className="experience-scene__canvas"
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 5], fov: 40 }}
      fallback={null}
      onCreated={() => onReady()}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.52} />
        <hemisphereLight args={["#f3f4fa", "#151923", 0.8]} />
        <directionalLight position={[3.5, 4.2, 4.8]} intensity={2.05} color="#f5f6fb" />
        <directionalLight position={[-3.8, 1.2, -2.8]} intensity={1.15} color="#92a7ff" />
        <FormSculpture progressRef={progressRef} active={active} />
      </Suspense>
    </Canvas>
  );
});

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

function stageFor(progress: number) {
  if (progress < 0.33) return "identity";
  if (progress < 0.68) return "curiosity";
  return "possibilities";
}

function handleAtlasLinkClick(event: ReactMouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const target = new URL(event.currentTarget.href);
  if (window.location.pathname !== "/") {
    window.location.assign(target.toString());
    return;
  }
  window.history.pushState({ atlasRoot: true }, "", target.pathname + target.search + target.hash);
  window.dispatchEvent(new Event("atlas:open"));
}

const ExperienceWorlds = memo(function ExperienceWorlds() {
  return (
    <section className="experience-worlds" id="worlds" aria-labelledby="experience-worlds-title">
      <div className="experience-worlds__intro">
        <p className="experience-kicker"><span>03 / THE WORLDS</span><span>ONE PRACTICE / MANY FORMS</span></p>
        <h2 id="experience-worlds-title">A wider field<br />of <em>view.</em></h2>
        <p>Choose a world to explore its projects, topics, and working notes in the Atlas.</p>
      </div>
      <nav className="experience-world-field" aria-label="Choose a world to enter the Atlas">
        <div className="experience-world-field__orbit experience-world-field__orbit--one" aria-hidden="true" />
        <div className="experience-world-field__orbit experience-world-field__orbit--two" aria-hidden="true" />
        <div className="experience-world-field__core" aria-hidden="true"><IdentityMark /></div>
        {worlds.map((world, index) => (
          <Link
            className={`experience-world-entrance experience-world-entrance--${index + 1}`}
            href={`/?atlas=${world.id}`}
            key={world.id}
            aria-label={`Open Atlas world: ${world.title}. ${world.description}`}
            onClick={handleAtlasLinkClick}
          >
            <span className="experience-world-entrance__number">0{index + 1} / ATLAS</span>
            <span className="experience-world-entrance__title">{world.title}</span>
            <span className="experience-world-entrance__intent">{world.description}</span>
            <span className="experience-world-entrance__open">Enter world <ArrowUpRight aria-hidden="true" /></span>
          </Link>
        ))}
      </nav>
      <p className="experience-worlds__footnote">Each entrance opens the living index. Projects and topics stay in the Atlas, where their context can travel with them.</p>
    </section>
  );
});

const ExperienceAtlasPortal = memo(function ExperienceAtlasPortal() {
  return (
    <section className="experience-atlas" aria-labelledby="experience-atlas-title">
      <div className="experience-atlas__inner">
        <div className="experience-atlas__depth" aria-hidden="true">
          <span /><span /><span /><span />
          <div className="experience-atlas__depth-mark"><IdentityMark /></div>
        </div>
        <div className="experience-atlas__copy">
          <p className="experience-kicker"><span>04 / THE ATLAS</span><span>A PORTAL INTO THE DETAILS</span></p>
          <h2 id="experience-atlas-title">Go a little <em>deeper.</em></h2>
          <p>Projects, experiments, ideas, and the paths between them—collected in one working map.</p>
          <Link className="experience-button experience-button--signal" href="/?atlas=overview" onClick={handleAtlasLinkClick}>Open the Atlas <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
});

const ExperienceContinuation = memo(function ExperienceContinuation() {
  return (
    <section className="experience-continuation" id="continuation" aria-labelledby="continuation-title">
      <div className="experience-continuation__poster">
        <p className="experience-kicker"><span>05 / CONTINUATION</span><span>NILESH KOWE · IN PROGRESS</span></p>
        <div className="experience-continuation__poster-body">
          <IdentityMark className="experience-continuation__mark" />
          <h2 id="continuation-title">Still<br /><em>in progress.</em></h2>
          <p>Bring a real workflow worth improving.</p>
          <Link href="/contact">Let’s make something useful <ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div className="experience-continuation__foot"><span>BUILD / LEARN / REPEAT</span><a href="#top">Back to the beginning <ArrowUpRight aria-hidden="true" /></a></div>
      </div>
    </section>
  );
});

export default function ExperienceScene() {
  const sequenceRef = useRef<HTMLElement>(null);
  const sceneProgressRef = useRef(0);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [activeStage, setActiveStage] = useState("identity");
  const [enhanced, setEnhanced] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [webglAllowed, setWebglAllowed] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const ribbonProgress = clamp((sceneProgress - 0.68) / 0.32);
  const canvasActive = webglAllowed && sceneVisible;
  const fallbackTransform = !staticMode
    ? `translate3d(${18 - sceneProgress * 45}px, ${12 - sceneProgress * 60}px, 0) rotate(${sceneProgress * 29 - 7}deg) scale(${0.77 + Math.sin(sceneProgress * Math.PI) * 0.34 + sceneProgress * 0.08})`
    : undefined;

  const handleCanvasReady = useCallback(() => setWebglReady(true), []);

  useEffect(() => {
    const section = sequenceRef.current;
    if (!section) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const largeViewport = window.matchMedia("(min-width: 900px)");
    let frame = 0;

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (motionPreference.matches) return;
        const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
        const progress = clamp(-section.getBoundingClientRect().top / distance);
        sceneProgressRef.current = progress;
        section.style.setProperty("--scene-progress", progress.toFixed(4));
        setSceneProgress((current) => Math.abs(current - progress) > 0.002 ? progress : current);

        const stage = stageFor(progress);
        setActiveStage((current) => current === stage ? current : stage);
      });
    };

    const updateCapabilities = () => {
      const shouldEnhance = !motionPreference.matches;
      setEnhanced(shouldEnhance);
      setStaticMode(!shouldEnhance);
      setWebglAllowed(shouldEnhance && largeViewport.matches);
      if (!shouldEnhance) {
        sceneProgressRef.current = 0;
        setSceneProgress(0);
        setActiveStage("identity");
        setWebglReady(false);
      } else {
        update();
      }
    };

    updateCapabilities();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", updateCapabilities);
    motionPreference.addEventListener("change", updateCapabilities);
    largeViewport.addEventListener("change", updateCapabilities);

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => setSceneVisible(Boolean(entries[0]?.isIntersecting)), { rootMargin: "120px 0px" });
      observer.observe(section);
    } else {
      setSceneVisible(true);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", updateCapabilities);
      motionPreference.removeEventListener("change", updateCapabilities);
      largeViewport.removeEventListener("change", updateCapabilities);
    };
  }, []);

  useEffect(() => {
    if (!canvasActive) setWebglReady(false);
  }, [canvasActive]);

  const stagePanels = [
    { id: "identity", className: "identity" },
    { id: "curiosity", className: "curiosity" },
    { id: "possibilities", className: "possibilities" },
  ];

  return (
    <>
      <section
        className={`experience-scene${staticMode ? "" : " experience-scene--enhanced"}${!enhanced && !staticMode ? " experience-scene--pending" : ""}${staticMode ? " experience-scene--static" : ""}${webglReady ? " experience-scene--webgl" : ""}`}
        id="top"
        ref={sequenceRef}
        data-stage={activeStage}
        style={{ "--scene-progress": sceneProgress } as CSSProperties}
        aria-label="A scroll-led introduction to Nilesh Kowe’s work"
      >
        <div className="experience-scene__sticky-shell">
          <div className="experience-scene__scene-head">
            <span>NILESH KOWE <i>·</i> IN PROGRESS / 2026</span>
            <span>PERSONAL PRACTICE / 01—06 WORLDS</span>
            <Link href="/?atlas=overview" onClick={handleAtlasLinkClick}>ATLAS <ArrowUpRight /></Link>
          </div>
          <div className="experience-scene__artstage" aria-hidden="true">
            <div className="experience-scene__fallback" style={{ transform: fallbackTransform }}><FormSculptureFallback className="experience-scene__fallback-art" visible={!webglReady} /></div>
            {canvasActive && <SceneCanvas progressRef={sceneProgressRef} active={canvasActive} onReady={handleCanvasReady} />}
            <div className="experience-scene__ribbon-wrap" style={{ opacity: ribbonProgress }}>{ribbonProgress > 0.01 && <IdentityRibbon progress={ribbonProgress} className="experience-scene__ribbon" />}</div>
            <div className="experience-scene__crosshair experience-scene__crosshair--one" />
            <div className="experience-scene__crosshair experience-scene__crosshair--two" />
          </div>

          <div className="experience-scene__panels">
            {stagePanels.map((panel, index) => (
              <article
                className={`experience-scene__panel experience-scene__panel--${panel.className}`}
                key={panel.id}
                aria-hidden={!staticMode && activeStage !== panel.id}
                inert={!staticMode && activeStage !== panel.id}
              >
                {index === 0 && (
                  <div className="experience-scene__copy experience-scene__copy--identity">
                    <p className="experience-kicker"><span>NILESH / IN PROGRESS · 2026</span><span>PERSONAL PRACTICE / 01—06 WORLDS</span></p>
                    <h1>NILESH<br /><span>KOWE</span></h1>
                    <p className="experience-scene__in-progress"><em>In</em> Progress.</p>
                    <div className="experience-scene__identity-footer">
                      <div className="experience-scene__identity-note"><span>A WIDER FIELD OF VIEW</span><p>I build things to see what they can become.</p></div>
                      <a className="experience-button experience-button--outline" href="#worlds">Explore the work <ArrowUpRight aria-hidden="true" /></a>
                    </div>
                    <span className="experience-scene__vertical-note">SCROLL INTO THE WORK <i aria-hidden="true">↓</i></span>
                  </div>
                )}
                {index === 1 && (
                  <div className="experience-scene__copy experience-scene__copy--curiosity">
                    <p className="experience-kicker"><span>01 / CURIOSITY</span><span>THE FIRST MOVE</span></p>
                    <h2>A question<br />becomes a <em>prototype.</em></h2>
                    <p className="experience-scene__dek">Start with an edge. Test what holds. Let the problem set the shape.</p>
                    <span className="experience-scene__scroll-note">CAMERA / APPROACH <i aria-hidden="true">↓</i></span>
                  </div>
                )}
                {index === 2 && (
                  <div className="experience-scene__copy experience-scene__copy--possibilities">
                    <p className="experience-kicker"><span>02 / POSSIBILITIES</span><span>THE FORM OPENS</span></p>
                    <h2>One form.<br /><em>More directions.</em></h2>
                    <p className="experience-scene__dek">Fragments find their own balance. A new system comes into view.</p>
                    <a className="experience-button experience-button--outline" href="#worlds">Enter the worlds <ArrowDown aria-hidden="true" /></a>
                    <span className="experience-scene__scroll-note">FORM / FRAGMENT <i aria-hidden="true">↓</i></span>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="experience-scene__world-index" aria-hidden="true">{worlds.map((world, index) => <span key={world.id}><i>0{index + 1}</i> {world.title.toUpperCase()}</span>)}</div>
          <div className="experience-scene__progress" aria-hidden="true"><span><i style={{ transform: `scaleX(${sceneProgress})` }} /></span><b>SCENE {String(Math.min(3, Math.floor(sceneProgress * 3) + 1)).padStart(2, "0")} / 03</b></div>
        </div>
      </section>

      <noscript><div className="experience-scene__noscript"><p>01 / CURIOSITY — A question becomes a prototype.</p><p>02 / POSSIBILITIES — One form. More directions.</p></div></noscript>

      <ExperienceWorlds />
      <ExperienceAtlasPortal />
      <ExperienceContinuation />
    </>
  );
}
