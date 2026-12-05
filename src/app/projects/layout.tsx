import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Explore selected work by Nilesh Kowe across digital pathology, applied machine learning, computer vision and software systems.",
  openGraph: {
    title: "Selected Work | Nilesh Kowe",
    description: "Projects across digital pathology, applied machine learning, computer vision and software systems.",
  },
  alternates: { canonical: "/projects" },
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
