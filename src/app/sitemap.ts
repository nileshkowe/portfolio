import type { MetadataRoute } from "next";
import { projects } from "@/lib/studioContent";

const siteUrl = "https://nileshkowe.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/projects`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/lab`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/contact`, changeFrequency: "yearly", priority: 0.6 },
    ...projects.map(({ id }) => ({
      url: `${siteUrl}/projects/${id}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
