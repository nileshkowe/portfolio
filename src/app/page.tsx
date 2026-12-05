import type { Metadata } from "next";
import dynamic from "next/dynamic";
import About from "@/components/studio/About";
import Contact from "@/components/studio/Contact";
import Hero from "@/components/studio/Hero";
import Work from "@/components/studio/WorkSection";
import Systems from "@/components/studio/Systems";

const Lab = dynamic(() => import("@/components/studio/Lab"));
const Choreography = dynamic(() => import("@/components/studio/Choreography"));

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return <><Hero /><Work /><Systems /><Choreography /><Lab /><About /><Contact /></>;
}
