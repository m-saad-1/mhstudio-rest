import type { Metadata } from "next";
import { ResourcePage } from "@/components/marketing/resource-page";

export const metadata: Metadata = { title: "Blogs", description: "Restaurant website and ordering insights from MhStudio." };

export default function BlogsPage() {
  return <ResourcePage eyebrow="Blogs" title="Practical thinking for restaurant teams." description="Quick reads focused on the decisions that shape a useful digital guest experience." entries={[
    { title: "Make your menu easy to use on a phone", description: "Most guests decide quickly. A mobile menu should help them find a dish, understand it, and act without pinching or hunting.", points: ["Lead with familiar categories and clear item names.", "Show prices, modifiers, and availability beside each item.", "Keep ordering or booking actions visible and easy to tap."], href: "/services/restaurant-websites-and-apps", linkLabel: "Explore website design" },
    { title: "Connect online orders to kitchen work", description: "An order is only smooth when the guest experience and staff workflow agree. Plan the handoff before adding more channels.", points: ["Use one source of truth for order status.", "Make modifiers and special notes visible to the kitchen.", "Tell guests clearly when an order is accepted and ready."], href: "/services/online-ordering-systems", linkLabel: "Explore online ordering" },
    { title: "What a restaurant website needs before launch", description: "A polished design needs accurate operational details behind it. Gather these early so launch week is about testing, not missing content.", points: ["Confirm hours, addresses, contact methods, and booking links.", "Prepare approved photos and up-to-date menu details.", "Check mobile navigation, forms, and every primary action."], href: "/resources/launch-guides", linkLabel: "Use the launch guide" },
  ]} />;
}
