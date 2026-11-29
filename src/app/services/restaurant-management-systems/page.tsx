import type { Metadata } from "next";
import { IntentLink as Link } from "@/components/ui/intent-link";
import { ResponsiveImage, SERVICE_IMAGE_SIZES } from "@/components/ui/responsive-image";
import type { ResponsiveImageName } from "@/data/responsive-images";
import { SectionHeading } from "@/components/ui/section-heading";
import { getZoomImage } from "@/lib/zoom-image";
import Check from "lucide-react/dist/esm/icons/check";
import ArrowRight from "lucide-react/dist/esm/icons/arrow-right";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";

export const metadata: Metadata = {
  title: "Restaurant Management Systems (RMS)",
  description: "Manage restaurant orders, tables, kitchen tickets, inventory, and branches in one connected RMS workflow.",
};

function Preview({ name, source, alt, priority = false }: { name: ResponsiveImageName; source: string; alt: string; priority?: boolean }) {
  return <div className="relative aspect-[16/10] min-w-0 overflow-hidden rounded-card border border-border-strong bg-surface shadow-card">
    <Zoom zoomImg={getZoomImage(source)}>
      <ResponsiveImage name={name} alt={alt} fill priority={priority} sizes={SERVICE_IMAGE_SIZES} className="object-cover object-top" />
    </Zoom>
  </div>;
}

const tableSteps = [
  { title: "Seat", description: "See which tables are free, occupied, or awaiting service." },
  { title: "Order", description: "Keep staff orders and table QR orders attached to the same table." },
  { title: "Serve", description: "Track additions and send kitchen work with table context." },
  { title: "Settle", description: "Keep an open check until the guest is ready to pay." },
];

const kitchenFeatures = [
  { title: "One queue", description: "Bring dine-in, takeaway, and delivery tickets into a clear preparation view." },
  { title: "Useful ticket detail", description: "Show modifiers, special instructions, order source, and timing where cooks need them." },
  { title: "Station routing", description: "Send relevant items to the appropriate preparation station." },
  { title: "Visible progress", description: "Move tickets from new to preparing to ready so service teams know what happens next." },
];

const connectedServices = [
  { title: "Point of Sale", description: "Take payments and manage front-of-house orders.", href: "/services/point-of-sale-systems" },
  { title: "Online Ordering", description: "Accept direct pickup and delivery orders.", href: "/services/online-ordering-systems" },
  { title: "QR Menu", description: "Let guests order from their table.", href: "/services/qr-menu-self-ordering" },
  { title: "Delivery & Fleet", description: "Hand ready orders to dispatch and riders.", href: "/services/delivery-and-fleet-management" },
];

export default function RestaurantManagementSystemsPage() {
  return <>
    <section className="content-shell pb-10 pt-8 sm:pt-12 lg:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Link href="/services" className="mb-5 flex min-h-11 w-fit items-center text-sm font-medium text-foreground-muted hover:text-foreground">All services</Link>
          <span className="eyebrow mb-5">Restaurant Management System</span>
          <h1 className="type-display text-foreground">One clear view of your restaurant.</h1>
          <p className="type-lead mt-6 text-foreground-body">Manage orders, dine-in tables, kitchen tickets, inventory, and branch activity in one connected workflow.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/demo" className="button-primary">Get Free Demo</Link>
            <Link href="#how-it-works" className="button-secondary">Explore the workflow</Link>
          </div>
        </div>
        <Preview name="rms-dashboard" source="/images/restaurant-management-dashboard-workspace.avif" alt="Restaurant management dashboard overview" priority />
      </div>
    </section>

    <section id="how-it-works" className="section-space section-divider scroll-mt-32 bg-surface-secondary">
      <div className="content-shell">
        <SectionHeading eyebrow="How it works" title="From order to handoff in one system." description="The RMS keeps order status and operational context together. Each team sees the information needed for its part of service." />
        <div className="mt-10 grid gap-3 md:grid-cols-5">
          {[
            { title: "Order source", detail: "POS, website, or table QR" },
            { title: "RMS", detail: "One order record and status" },
            { title: "Table or pickup", detail: "Guest and fulfillment context" },
            { title: "Kitchen", detail: "Ticket and preparation status" },
            { title: "Handoff", detail: "Serve, collect, or dispatch" },
          ].map((step, index) => <div key={step.title} className={`surface-card p-5 ${index === 1 ? "border-accent-border/40 bg-accent-soft" : ""}`}>
            <h3 className="text-sm font-semibold text-foreground">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-body">{step.detail}</p>
          </div>)}
        </div>
      </div>
    </section>

    <section id="dine-in" className="section-space section-divider scroll-mt-32">
      <div className="content-shell grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Dine-in & table management" title="Keep every table and open check in view." description="A table is more than a seat number. Staff need to see its status, orders, additions, and bill as service moves forward." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {tableSteps.map((step) => <div key={step.title} className="surface-card p-5">
              <h3 className="font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-body">{step.description}</p>
            </div>)}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-foreground-body">Table QR ordering and staff-entered orders share the same table context. The POS handles payment while the RMS keeps the service record connected.</p>
        </div>
        <Preview name="dine-in" source="/images/modern-restaurant-table-management-dashboard.avif" alt="Dine-in table management dashboard" />
      </div>
    </section>

    <section id="kitchen-display" className="section-space section-divider scroll-mt-32 bg-surface-secondary">
      <div className="content-shell grid items-center gap-10 lg:grid-cols-2">
        <div className="order-2 lg:order-1"><Preview name="kds" source="/images/modern-kitchen-display-system-showcase.avif" alt="Kitchen display with digital order tickets" /></div>
        <div className="order-1 lg:order-2">
          <SectionHeading eyebrow="Kitchen display system" title="Give the kitchen the right ticket at the right time." description="The KDS is the kitchen view of the RMS workflow. Orders arrive with their source and preparation details, then move through clear statuses." />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {kitchenFeatures.map((feature) => <div key={feature.title} className="surface-card p-5">
              <h3 className="font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground-body">{feature.description}</p>
            </div>)}
          </div>
        </div>
      </div>
    </section>

    <section className="section-space section-divider">
      <div className="content-shell">
        <SectionHeading eyebrow="Management view" title="See what needs attention across the business." description="Once orders, tables, and kitchen activity share one record, managers can review the wider operation without collecting updates from separate tools." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Orders", detail: "Track active orders and fulfillment status." },
            { title: "Inventory", detail: "Review stock and purchasing information." },
            { title: "Customers", detail: "Understand order history and repeat visits." },
            { title: "Branches", detail: "Compare location activity in one view." },
          ].map((item) => <div key={item.title} className="surface-card p-6">
            <Check className="h-5 w-5 text-accent-text" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground-body">{item.detail}</p>
          </div>)}
        </div>
      </div>
    </section>

    <section className="section-space section-divider bg-surface-secondary">
      <div className="content-shell">
        <SectionHeading eyebrow="Connected services" title="Add the channels your restaurant needs." description="These services have their own roles. They connect to the RMS without repeating its management workflow." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {connectedServices.map((service) => <Link key={service.href} href={service.href} className="surface-card group flex flex-col p-6 transition-colors hover:border-accent-border/40">
            <h3 className="font-semibold text-foreground">{service.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground-body">{service.description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent-text">Explore service <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
          </Link>)}
        </div>
      </div>
    </section>

    <section className="section-space">
      <div className="content-shell surface-card p-7 text-center sm:p-10">
        <h2 className="type-section text-foreground">See how the RMS fits your restaurant.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-foreground-body">Tell us how your team handles tables, orders, and kitchen work. We will focus the demo on the workflow you want to improve.</p>
        <Link href="/demo" className="button-primary mt-7">Request a Free Demo</Link>
      </div>
    </section>
  </>;
}
