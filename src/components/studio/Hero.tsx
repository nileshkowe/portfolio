import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="studio-hero" aria-labelledby="studio-hero-title">
      <div className="studio-hero__frame">
        <div className="studio-hero__topline">
          <p className="studio-hero__folio">Portfolio <span>—</span> 2026</p>
          <p className="studio-hero__location">
            <span className="studio-hero__status" aria-hidden="true" />
            Pune, India
          </p>
        </div>

        <div className="studio-hero__body">
          <div className="studio-hero__copy">
            <p className="studio-hero__eyebrow">01 <span>Software + intelligence</span></p>
            <h1 className="studio-hero__name" id="studio-hero-title">
              <span>Nilesh</span>
              <span>Kowe<em>.</em></span>
            </h1>

            <div className="studio-hero__statement">
              <span className="studio-hero__statement-mark" aria-hidden="true" />
              <h2>Engineering <em>beyond</em> the interface.</h2>
            </div>

            <p className="studio-hero__intro">
              I build thoughtful digital products and practical AI systems, from the first interaction to the logic beneath it.
            </p>

            <div className="studio-hero__actions">
              <Link className="studio-hero__action studio-hero__action--primary" href="/projects">
                <span>Explore selected work</span>
                <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.8} />
              </Link>
              <Link className="studio-hero__action studio-hero__action--secondary" href="/contact">
                <span>Get in touch</span>
                <ArrowUpRight aria-hidden="true" size={18} strokeWidth={1.8} />
              </Link>
            </div>
          </div>

          <figure className="studio-hero__portrait">
            <span className="studio-hero__portrait-block" aria-hidden="true" />
            <div className="studio-hero__portrait-topline">
              <span>Profile / 001</span>
              <Image
                src="/brand/crosshair.svg"
                alt=""
                aria-hidden="true"
                width={22}
                height={22}
              />
            </div>
            <div className="studio-hero__portrait-image">
              <Image
                src="/images/hero-image.png"
                alt="Nilesh Kowe, software engineer and AI/ML engineer"
                fill
                priority
                sizes="(min-width: 900px) 36vw, (min-width: 640px) 55vw, 90vw"
                className="studio-hero__photo"
              />
            </div>
            <figcaption className="studio-hero__portrait-caption">
              <span>Software engineering</span>
              <span>AI / ML</span>
            </figcaption>
            <span className="studio-hero__portrait-index" aria-hidden="true">NK—01</span>
          </figure>
        </div>

        <div className="studio-hero__bottomline">
          <p>Computer vision / applied systems</p>
          <a className="studio-hero__scroll" href="#work">
            <span>Scroll to explore</span>
            <ArrowDown aria-hidden="true" size={15} strokeWidth={1.8} />
          </a>
        </div>
      </div>
    </section>
  );
}
