import { IntentLink as Link } from "@/components/ui/intent-link";
import { PageHero } from "@/components/marketing/page-hero";

export type ResourceEntry = { title: string; description: string; points: string[]; href?: string; linkLabel?: string };

export function ResourcePage({ eyebrow, title, description, entries }: { eyebrow: string; title: string; description: string; entries: ResourceEntry[] }) {
  return <>
    <PageHero eyebrow={eyebrow} title={title} description={description} primaryCta={{ label: "Discuss your project", href: "/contact" }} />
    <section className="section-space">
      <div className="content-shell grid gap-6 md:grid-cols-2">
        {entries.map((entry) => <article key={entry.title} className="surface-card flex h-full flex-col p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-foreground">{entry.title}</h2>
          <p className="mt-3 leading-relaxed text-foreground-body">{entry.description}</p>
          <ul className="mt-6 space-y-3 text-sm leading-relaxed text-foreground-body">
            {entry.points.map((point) => <li key={point} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{point}</li>)}
          </ul>
          {entry.href && <Link href={entry.href} className="mt-auto pt-6 font-semibold text-accent-text hover:text-foreground">{entry.linkLabel ?? "Read more"}</Link>}
        </article>)}
      </div>
    </section>
  </>;
}
