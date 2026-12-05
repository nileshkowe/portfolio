import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Career and practice of Nilesh Kowe, AI/ML engineer at Pixonate Labs in Pune.",
  alternates: { canonical: "/about" },
};

export default function AboutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
