import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import "./Contact.css";

const email = "nileshkowe27@gmail.com";

export default function Contact() {
  return (
    <footer id="contact" className="studio-contact">
      <div className="studio-contact__inner">
        <div className="studio-contact__meta"><span>06 / CONTACT</span><span>PUNE, INDIA</span></div>
        <h2>Let’s get<br />to work<span>.</span></h2>
        <a className="studio-contact__primary" href={`mailto:${email}`}>
          <span>{email}</span><ArrowUpRight aria-hidden="true" />
        </a>
        <div className="studio-contact__bottom">
          <span>NILESH KOWE / AI &amp; ML ENGINEERING</span>
          <a href="https://www.linkedin.com/in/nilesh-kowe-618735204/">LinkedIn <ArrowUpRight aria-hidden="true" /></a>
          <a href="https://github.com/nileshkowe">GitHub <ArrowUpRight aria-hidden="true" /></a>
          <a href="/documents/NILESH_CV_26.pdf" download>Résumé <ArrowDownRight aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}
