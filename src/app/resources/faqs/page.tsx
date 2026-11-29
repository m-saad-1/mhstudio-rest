import type { Metadata } from "next";
import { ResourcePage } from "@/components/marketing/resource-page";

export const metadata: Metadata = { title: "FAQs", description: "Answers to common restaurant website and system project questions." };

export default function FaqsPage() {
  return <ResourcePage eyebrow="FAQs" title="Answers before you get started." description="A quick guide to the questions restaurant teams often ask when planning a digital project." entries={[
    { title: "What information do we need to provide?", description: "Your brand assets, current menu, locations, opening hours, contact details, and the main goal for the site are the best starting points.", points: ["Photos and approved copy help the design feel like your restaurant.", "We can identify missing details during discovery."], href: "/resources/launch-guides", linkLabel: "See the preparation guide" },
    { title: "Can the website connect to our existing tools?", description: "Integration options depend on the booking, POS, payment, or delivery provider and its available connection methods.", points: ["Share your current tools during discovery.", "We review the available integrations before recommending a workflow."], href: "/services/supporting-services", linkLabel: "Explore integrations" },
    { title: "How do we review progress?", description: "The process includes planning, design review, build, testing, and handoff, with opportunities to check the experience before launch.", points: ["Feedback is easiest when one person gathers the team's comments.", "Test the key guest tasks on mobile as well as desktop."], href: "/process", linkLabel: "See our process" },
    { title: "Can we request a demo first?", description: "Yes. Share your restaurant details and what you want to see; the team can prepare a tailored preview or discuss a live walkthrough.", points: ["Tell us the type of service you need.", "Include any existing website or design references."], href: "/demo", linkLabel: "Request a demo" },
  ]} />;
}
