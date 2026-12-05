import type { Metadata } from "next";
import Island from "@/components/v3/Island";
import "./globals.css";
import "@/components/studio/StudioShell.css";
import "@/components/studio/V3Review.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nileshkowe.vercel.app"),
  title: { default: "Nilesh Kowe / In Progress", template: "%s · Nilesh Kowe" },
  description: "Nilesh Kowe’s evolving portfolio of software, intelligent systems, creative experiments, and ideas for what comes next.",
  openGraph: {
    type: "website",
    title: "Nilesh Kowe / In Progress",
    description: "Explore projects, experiments, and works in progress across six worlds.",
  },
  twitter: { card: "summary_large_image" },
};

const identity = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nilesh Kowe",
  url: "https://nileshkowe.vercel.app",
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
