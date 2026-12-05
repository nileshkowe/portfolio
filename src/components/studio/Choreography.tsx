'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Choreography.css'

const stages = [
  {
    number: '01',
    label: 'Register',
    title: 'Find the tissue.',
    copy: 'A quick low-power pass locates the specimen and keeps every later step anchored to the same coordinates.',
    tag: 'LOW POWER',
  },
  {
    number: '02',
    label: 'Traverse',
    title: 'Move in a raster.',
    copy: 'The stage advances row by row. Each field overlaps its neighbour so the edges can be aligned cleanly.',
    tag: 'ORDERED FIELDS',
  },
  {
    number: '03',
    label: 'Stitch',
    title: 'Join the fields.',
    copy: 'Matching features across the overlap gives the mosaic a continuous view without losing local detail.',
    tag: 'OVERLAP MATCH',
  },
  {
    number: '04',
    label: 'Validate',
    title: 'Check the whole slide.',
    copy: 'Coverage, focus, and tile quality are reviewed before the image is ready for analysis.',
    tag: 'QUALITY CONTROL',
  },
]

/**
 * A scroll-linked walkthrough of a whole-slide imaging pipeline.
 * The complete sequence is visible in normal document flow by default. On
 * wide screens, GSAP progressively enhances it into a pinned horizontal pass.
 */
export default function Choreography() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    const ctx = gsap.context(() => {
      media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const viewport = section.querySelector<HTMLElement>('.studio-choreo__viewport')
        const track = section.querySelector<HTMLElement>('.studio-choreo__track')
        const fill = section.querySelector<HTMLElement>('.studio-choreo__progress-fill')
        const steps = Array.from(section.querySelectorAll<HTMLElement>('.studio-choreo__step'))
        if (!viewport || !track || !fill || steps.length === 0) return

        // Only switch layouts after the animation has been set up. If GSAP or
        // ScrollTrigger is unavailable, the vertical list remains fully usable.
        section.classList.add('studio-choreo--enhanced')
        const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)

        gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(getDistance(), window.innerHeight * 1.15)}`,
            scrub: 0.7,
            pin: viewport,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(fill, { scaleX: self.progress })
              const active = Math.min(steps.length - 1, Math.floor(self.progress * steps.length))
              steps.forEach((step, index) => {
                step.classList.toggle('is-current', index === active)
                if (index === active) step.setAttribute('aria-current', 'step')
                else step.removeAttribute('aria-current')
              })
            },
          },
        })

        return () => section.classList.remove('studio-choreo--enhanced')
      })

    }, section)

    return () => {
      ctx.revert()
      media.revert()
    }
  }, [])

  return (
    <section className="studio-choreo" ref={sectionRef} aria-labelledby="studio-choreo-title">
      <div className="studio-choreo__intro">
        <p className="studio-choreo__eyebrow"><span>FIELD NOTES / 01</span> WHOLE-SLIDE IMAGING</p>
        <div className="studio-choreo__heading-row">
          <h2 id="studio-choreo-title">A scan is a <em>choreography.</em></h2>
          <p className="studio-choreo__lede">Small, ordered moves turn a glass slide into one image you can trust.</p>
        </div>
      </div>

      <div className="studio-choreo__viewport">
        <div className="studio-choreo__topline" aria-hidden="true">
          <span>THE WORKFLOW</span>
          <span>01 — 04 <i>●</i></span>
        </div>
        <ol className="studio-choreo__track">
          {stages.map((stage, index) => (
            <li className={`studio-choreo__step${index === 0 ? ' is-current' : ''}`} key={stage.number}>
              <div className="studio-choreo__step-head">
                <span className="studio-choreo__number">{stage.number}</span>
                <span className="studio-choreo__label">{stage.label}</span>
              </div>
              <div className={`studio-choreo__diagram studio-choreo__diagram--${index + 1}`} aria-hidden="true">
                <span className="studio-choreo__diagram-caption">{stage.tag}</span>
                {index === 0 && <span className="studio-choreo__target"><i /><i /><i /></span>}
                {index === 1 && <span className="studio-choreo__raster"><i /><i /><i /><i /><i /><i /><b /></span>}
                {index === 2 && <span className="studio-choreo__tiles"><i /><i /><i /><i /><b>+</b></span>}
                {index === 3 && <span className="studio-choreo__quality"><i>✓</i><b /><b /><b /></span>}
              </div>
              <h3>{stage.title}</h3>
              <p>{stage.copy}</p>
            </li>
          ))}
        </ol>
        <div className="studio-choreo__progress" aria-hidden="true">
          <span className="studio-choreo__progress-track"><i className="studio-choreo__progress-fill" /></span>
          <span>FOLLOW THE SEQUENCE <b>↘</b></span>
        </div>
      </div>
      <p className="studio-choreo__footnote">A simplified view of the capture pipeline — actual scan settings depend on the specimen and scanner.</p>
    </section>
  )
}
