import { ImageResponse } from "next/og";

export const alt = "Nilesh Kowe / In Progress";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      background: "#08090c", color: "#f0f0ec", width: "100%", height: "100%",
      display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#a8afbd", fontSize: 21 }}>
        <span>NILESH KOWE</span><span>AN EVOLVING PORTFOLIO</span>
      </div>
      <svg width="770" height="490" viewBox="0 0 770 490" style={{ position: "absolute", left: 300, top: 65 }} fill="none">
        <defs>
          <linearGradient id="titanium" x1="50" y1="25" x2="630" y2="475" gradientUnits="userSpaceOnUse">
            <stop stopColor="#191d28" />
            <stop offset=".27" stopColor="#f0f0ec" />
            <stop offset=".5" stopColor="#565e72" />
            <stop offset=".69" stopColor="#b1b9d0" />
            <stop offset="1" stopColor="#182039" />
          </linearGradient>
        </defs>
        <path d="M66 344L314 23 510 45 364 239 697 142 606 310 337 458 175 385 312 183Z" fill="url(#titanium)" stroke="#a8afbd" strokeWidth="1" />
        <path d="M314 23L312 183 175 385 66 344ZM510 45L364 239 337 458 312 183Z" fill="#08090c" fillOpacity=".55" />
        <path d="M364 239L697 142 606 310" stroke="#5271ff" strokeWidth="4" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 143, lineHeight: .82, fontWeight: 800, letterSpacing: -11 }}>
        <span>NILESH</span><span style={{ color: "#f0f0ec" }}>IN PROGRESS</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 17, borderTop: "1px solid #626a83", fontSize: 21 }}>
        <span>BUILDING / EXPLORING / BECOMING</span><span style={{ color: "#a8afbd" }}>PUNE, INDIA</span>
      </div>
    </div>,
    size,
  );
}
