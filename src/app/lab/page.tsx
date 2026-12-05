import type { Metadata } from "next";
import Lab from "@/components/studio/Lab";
import Choreography from "@/components/studio/Choreography";

export const metadata: Metadata = {
  title: "Engineering lab",
  description: "Explore synthetic imaging and machine vision experiments by Nilesh Kowe.",
  alternates: { canonical: "/lab" },
};

export default function LabPage() {
  return (
    <>
      <header className="v3-lab-heading">
        <p>EXPERIMENTS / ENGINEERING LAB</p>
        <h1>Image experiments.</h1>
        <p>Two simulations for exploring how machines scan and read images.</p>
      </header>
      <Lab />
      <Choreography />
    </>
  );
}
