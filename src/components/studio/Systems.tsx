"use client";

import { useState } from "react";
import "./Systems.css";

const stages = [
  { label: "Capture", caption: "A repeatable input", detail: "An industrial inspection starts with optics, stable illumination and repeatable part placement. Exposure and framing determine what an image can reveal before a model sees it." },
  { label: "Interpret", caption: "Evidence from pixels", detail: "Preprocessing isolates the region of interest. Detection, segmentation or OCR turns it into evidence that a decision rule can evaluate." },
  { label: "Decide", caption: "A useful machine signal", detail: "The inspection result needs to fit the surrounding controls. An accept or reject signal belongs alongside an explicit route for uncertain reads." },
  { label: "Review", caption: "Keep the failure legible", detail: "Preserving a frame and its decision makes a rejected part easier to diagnose. Examples of failure can inform the next round of validation." },
];

export default function Systems() {
  const [selected, setSelected] = useState(0);
  return (
    <section className="studio-systems" id="systems" aria-labelledby="systems-title">
      <div className="studio-systems__shell">
        <div className="studio-systems__intro">
          <p>03 / ENGINEERING DEPTH</p>
          <h2 id="systems-title">From frame<br />to feedback.</h2>
          <p>An illustrative inspection pipeline. Select a stage to trace the decision.</p>
        </div>
        <div className="studio-systems__diagram">
          <div className="studio-systems__stages" aria-label="Pipeline stages">
            {stages.map((stage, index) => (
              <button key={stage.label} type="button" aria-pressed={selected === index}
                onClick={() => setSelected(index)} aria-controls="stage-detail">
                <span>0{index + 1}</span>{stage.label}
              </button>
            ))}
          </div>
          <div className="studio-systems__detail" id="stage-detail" aria-live="polite">
            <h3>{stages[selected].caption}</h3><p>{stages[selected].detail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
