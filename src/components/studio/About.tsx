import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, GraduationCap, MapPin } from "lucide-react";
import { career, education, profile, workTopicGroups } from "@/lib/studioContent";
import "./About.css";

export default function About() {
  return (
    <section id="about" className="studio-about" aria-labelledby="studio-about-title">
      <div className="studio-about__inner">
        <div className="studio-about__masthead">
          <span>05 / ABOUT</span>
          <span className="studio-about__place"><MapPin aria-hidden="true" /> {profile.location}</span>
        </div>

        <header className="studio-about__intro">
          <div>
            <p className="studio-about__eyebrow">A little context</p>
            <h2 id="studio-about-title">Building the system<br />around the <em>model.</em></h2>
          </div>
          <div className="studio-about__intro-copy">
            <p className="studio-about__role">{profile.title}</p>
            <p>{profile.introduction}</p>
            <p>{profile.detail}</p>
          </div>
        </header>

        <div className="studio-about__story">
          <figure className="studio-about__portrait">
            <Image
              src="/images/about_me_profile.png"
              alt="Portrait of Nilesh Kowe"
              width={408}
              height={611}
              sizes="(max-width: 760px) 78vw, 34vw"
              priority={false}
            />
            <figcaption><span>Based in Pune</span><span>India · IN</span></figcaption>
          </figure>

          <div className="studio-about__career">
            <div className="studio-about__section-heading">
              <span className="studio-about__section-icon"><BriefcaseBusiness aria-hidden="true" /></span>
              <div>
                <p className="studio-about__eyebrow">Experience</p>
                <h3>Where the work happens</h3>
              </div>
            </div>

            <div className="studio-about__timeline">
              {career.map((entry, index) => (
                <article className="studio-about__role-card" key={entry.id}>
                  <div className="studio-about__role-date">
                    <span className="studio-about__index">0{index + 1}</span>
                    <span>{entry.period}</span>
                  </div>
                  <div className="studio-about__role-body">
                    <div className="studio-about__role-topline">
                      <div>
                        <h4>{entry.role}</h4>
                        <p className="studio-about__organization">{entry.organization} <span>·</span> {entry.location}</p>
                      </div>
                      {entry.current && <span className="studio-about__current">Current</span>}
                    </div>
                    <p className="studio-about__role-description">{entry.description}</p>
                    <ul>
                      {entry.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="studio-about__topics" aria-labelledby="studio-about-topics-title">
          <div className="studio-about__topics-heading">
            <div>
              <p className="studio-about__eyebrow">Across the wider portfolio</p>
              <h3 id="studio-about-topics-title">Related work topics</h3>
            </div>
            <span>Selected areas</span>
          </div>
          <div className="studio-about__topic-groups">
            {workTopicGroups.map((group) => (
              <div className="studio-about__topic-group" key={group.domain}>
                <h4>{group.domain}</h4>
                <ul>
                  {group.topics.map((topic) => <li key={topic.label}>{topic.label}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="studio-about__bottom">
          <div className="studio-about__education">
            <span className="studio-about__section-icon"><GraduationCap aria-hidden="true" /></span>
            <div>
              <p className="studio-about__eyebrow">Education · {education.period}</p>
              <h3>{education.qualification}</h3>
              <p>{education.institution} <span>·</span> {education.university}</p>
              <p className="studio-about__education-meta">{education.location} <span>·</span> CGPA {education.result}</p>
            </div>
          </div>
          <a className="studio-about__resume" href="/documents/NILESH_CV_26.pdf" download>
            <span>Download résumé</span><ArrowDownRight aria-hidden="true" />
          </a>
        </div>

        <div className="studio-about__footnote">
          <span>{profile.name}</span>
          <span>Computer vision · Medical imaging · Applied systems</span>
          <a href="https://www.linkedin.com/in/nilesh-kowe-618735204/" target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
