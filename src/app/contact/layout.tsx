import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Nilesh Kowe, AI/ML engineer in Pune, to discuss a project or collaboration.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
