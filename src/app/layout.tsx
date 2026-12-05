import type { Metadata } from "next";
import Island from "@/components/studio/Island";
import "./globals.css";
import "@/components/studio/StudioShell.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nileshkowe.vercel.app"),
  title: { default: "Nilesh Kowe — AI/ML Engineer", template: "%s · Nilesh Kowe" },
  description: "Nilesh Kowe is an AI/ML engineer in Pune working across industrial computer vision, medical imaging, document intelligence and software systems.",
  openGraph: {
    type: "website",
    title: "Nilesh Kowe — Engineering beyond the interface",
    description: "Selected systems, project notes and interactive engineering simulations.",
  },
  twitter: { card: "summary_large_image" },
};

const identity = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nilesh Kowe",
  jobTitle: "AI/ML Engineer",
  url: "https://nileshkowe.vercel.app",
  worksFor: { "@type": "Organization", name: "Pixonate Labs" },
  sameAs: ["https://github.com/nileshkowe", "https://www.linkedin.com/in/nilesh-kowe-618735204/"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="studio-skip" href="#main-content">Skip to content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(identity) }} />
        <Island />
        <main id="main-content" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
