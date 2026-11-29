import type { Metadata } from "next";
import { ResourcePage } from "@/components/marketing/resource-page";

export const metadata: Metadata = { title: "Launch Guides", description: "Checklists for planning and launching a restaurant website or ordering system." };

export default function LaunchGuidesPage() {
  return <ResourcePage eyebrow="Launch Guides" title="Launch with the details already in place." description="Use these checklists to prepare content, test the guest journey, and hand the finished system to your team." entries={[
    { title: "1. Gather your essentials", description: "Collect the information your guests and the build team need before design starts.", points: ["Confirm your logo, colors, locations, opening hours, and contact details.", "Provide a current menu with prices, modifiers, and allergen notes.", "Choose approved photography and decide who can sign off on content."] },
    { title: "2. Map the guest journey", description: "Decide what each visitor should be able to do from any device.", points: ["Choose the main action: order, reserve, call, or visit.", "Make location and menu details easy to find.", "Identify payment, booking, delivery, and POS integrations early."], href: "/services", linkLabel: "Explore services" },
    { title: "3. Test before publishing", description: "Walk through the finished experience like a first-time guest and a staff member.", points: ["Test navigation, forms, booking, and checkout on phone and desktop.", "Check prices, hours, links, confirmation messages, and emails.", "Ask staff to run sample orders and review the handoff to the kitchen."] },
    { title: "4. Prepare the team", description: "A launch succeeds when the team knows how to use and update the system.", points: ["Assign owners for menu and hours updates.", "Keep a short list of support contacts and escalation steps.", "Review early guest questions and improve unclear content."], href: "/process", linkLabel: "View our process" },
  ]} />;
}
