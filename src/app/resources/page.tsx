import type { Metadata } from "next";
import { ResourcePage } from "@/components/marketing/resource-page";

export const metadata: Metadata = { title: "Resources", description: "Practical restaurant technology guides, articles, case studies, and answers from MhStudio." };

export default function ResourcesPage() {
  return <ResourcePage eyebrow="Resources" title="Ideas and guidance for better restaurant experiences." description="Explore practical articles, launch checklists, project examples, and answers to common questions." entries={[
    { title: "Blogs", description: "Short, useful reads on restaurant websites, ordering, and operations.", points: ["Improve the guest journey from discovery to order.", "Choose the right tools for your team."], href: "/resources/blogs", linkLabel: "Explore blogs" },
    { title: "Launch Guides", description: "Step-by-step preparation for a smoother digital launch.", points: ["Organize your content and menu before build begins.", "Plan testing, training, and launch day."], href: "/resources/launch-guides", linkLabel: "View guides" },
    { title: "Case Studies", description: "See the design choices behind selected restaurant templates.", points: ["Browse live previews and project details.", "Find ideas for your own brand."], href: "/resources/case-studies", linkLabel: "See examples" },
    { title: "FAQs", description: "Clear answers about timelines, content, support, and integrations.", points: ["Understand what a project needs from your team.", "Learn how requests and handoff work."], href: "/resources/faqs", linkLabel: "Read FAQs" },
    { title: "Our Process", description: "Follow the stages from discovery to launch and ongoing support.", points: ["See what happens at each stage.", "Know when your feedback matters most."], href: "/process", linkLabel: "See the process" },
  ]} />;
}
