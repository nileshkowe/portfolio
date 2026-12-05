import type { Metadata } from "next";
import ExperienceScene from "@/components/v3/ExperienceScene";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return <ExperienceScene />;
}
