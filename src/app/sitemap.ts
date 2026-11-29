import type { MetadataRoute } from "next";
import { mainServices, portfolioItems } from "@/data/site-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();

  return [
    "",
    "/templates",
    "/services",
    ...mainServices.map((service) => service.href),
    "/services/supporting-services",
    "/process",
    "/about",
    "/resources",
    "/resources/blogs",
    "/resources/launch-guides",
    "/resources/case-studies",
    "/resources/faqs",
    "/contact",
    "/privacy",
    "/terms",
    ...portfolioItems.map((item) => `/case-study/${item.slug}`),
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
  }));
}
