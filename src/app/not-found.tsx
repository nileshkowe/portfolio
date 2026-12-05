import Link from "next/link";
import Contact from "@/components/studio/Contact";

export default function NotFound() {
  return (
    <>
      <section className="studio-error">
        <p>404 / PAGE NOT FOUND</p>
        <h1>This page moved or no longer exists.</h1>
        <Link href="/">Return home ↗</Link>
      </section>
      <Contact />
    </>
  );
}
