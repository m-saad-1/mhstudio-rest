import type { Metadata } from "next";
import { ResourcePage } from "@/components/marketing/resource-page";
import { portfolioItems } from "@/data/site-content";

export const metadata: Metadata = { title: "Case Studies", description: "Explore MhStudio restaurant website templates and project details." };

export default function CaseStudiesPage() {
  return <ResourcePage eyebrow="Case Studies" title="See how restaurant ideas become digital experiences." description="Browse selected template concepts, their design approach, and live previews." entries={portfolioItems.map((item) => ({ title: item.title, description: item.overview, points: [item.shortDescription, ...item.features.slice(0, 2)], href: `/case-study/${item.slug}`, linkLabel: "View project details" }))} />;
}
