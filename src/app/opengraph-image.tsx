import { ImageResponse } from "next/og";

export const alt = "Nilesh Kowe, AI/ML Engineer in Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ background: "#f3f0e8", color: "#20211f", width: "100%", height: "100%", padding: 62, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #20211f", paddingBottom: 18, fontSize: 23 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="42" height="42" viewBox="0 0 40 40" fill="none">
            <path d="M5.5 32V8l15 24V8M25 8v24m0-11 10-13M25 21l10 11" stroke="#20211f" strokeWidth="3.5" strokeLinecap="square" strokeLinejoin="miter" />
            <circle cx="35" cy="8" r="2.25" fill="#f05a28" />
          </svg>
          <span>INDEPENDENT PORTFOLIO</span>
        </div>
        <span>AI / ML ENGINEERING</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", lineHeight: 1, fontWeight: 700, fontSize: 129, letterSpacing: -10 }}>
          Nilesh Kowe<span style={{ color: "#f05a28" }}>.</span>
        </div>
        <div style={{ display: "flex", fontSize: 39, marginTop: 24 }}>Engineering beyond the interface.</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #20211f", paddingTop: 18, fontSize: 23 }}>
        <span>COMPUTER VISION / DOCUMENT AI / SOFTWARE SYSTEMS</span><span>PUNE, IN</span>
      </div>
    </div>, size,
  );
}
