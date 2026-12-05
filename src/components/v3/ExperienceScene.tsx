"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { worlds } from "@/lib/progressContent";
import "./IdentityArt.css";
import "./Flight.css";

function openAtlas(event: MouseEvent<HTMLAnchorElement>) {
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

export default function ExperienceScene() {
  return (
    <section className="flight" id="top" aria-labelledby="flight-title">
      <div className="flight__sky" aria-hidden="true" />
      <div className="flight__planet" aria-hidden="true" />
      <div className="flight__horizon" aria-hidden="true" />

      <div className="flight__copy">
        <h1 id="flight-title">Nilesh Kowe{" "}<em>In progress.</em></h1>
        <p>Building an open-ended practice across intelligent systems, experiments, and things yet to be named.</p>
        <Link href="/?atlas=overview" onClick={openAtlas}>Open the Atlas <ArrowUpRight aria-hidden="true" /></Link>
      </div>

      <nav className="flight__index" aria-label="Explore the six Atlas worlds">
        {worlds.map((world, index) => (
          <Link key={world.id} href={`/?atlas=${world.id}`} onClick={openAtlas}>
            <span>{String(index + 1).padStart(2, "0")}</span> {world.title}
          </Link>
        ))}
      </nav>
    </section>
  );
}
