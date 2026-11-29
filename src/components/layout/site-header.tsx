"use client";

import { IntentLink as Link } from "@/components/ui/intent-link";
import { usePathname } from "next/navigation";
import Menu from "lucide-react/dist/esm/icons/menu";
import X from "lucide-react/dist/esm/icons/x";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down";
import { navigationItems, resourceNavigationItems, serviceNavigationItems, type NavItem } from "@/data/site-content";
import { Modal } from "@/components/ui/modal";

function NavDropdown({ label, items, active, pathname, mobile = false, onNavigate }: { label: string; items: NavItem[]; active: boolean; pathname: string; mobile?: boolean; onNavigate?: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const panelId = `${label.toLowerCase()}-${mobile ? "mobile" : "desktop"}-links`;
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onNavigationClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("click", onNavigationClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("click", onNavigationClick);
    };
  }, []);

  return (
    <div ref={ref} className={`${mobile ? "mobile-nav-dropdown" : "nav-dropdown"} ${open ? "is-open" : ""}`} onMouseEnter={() => { if (!mobile) setOpen(true); }} onMouseLeave={() => { if (!mobile) setOpen(false); }} onBlurCapture={(event) => { if (!ref.current?.contains(event.relatedTarget as Node)) setOpen(false); }} onKeyDown={(event) => {
      if (event.key === "Escape") { setOpen(false); ref.current?.querySelector("button")?.focus(); }
      if (event.key === "ArrowDown" && document.activeElement === ref.current?.querySelector("button")) { event.preventDefault(); setOpen(true); requestAnimationFrame(() => ref.current?.querySelector("a")?.focus()); }
    }}>
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((current) => !current)} className={mobile ? `flex min-h-12 w-full cursor-pointer items-center justify-between rounded-control px-4 py-3 text-lg font-semibold transition-colors hover:bg-surface-secondary ${active ? "bg-accent-soft text-accent-text" : "text-foreground"}` : `nav-dropdown-trigger inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-3 text-sm font-semibold transition-colors ${active ? "bg-accent-soft text-accent-text" : "text-foreground-body"}`}>
        {label}<ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform duration-200" />
      </button>
      <div id={panelId} className={mobile ? "mobile-nav-dropdown-panel" : `nav-dropdown-menu ${label === "Services" ? "services-menu" : "resources-menu"}`}>
        {!mobile && <div className="nav-dropdown-intro"><strong>{label}</strong><span>{label === "Services" ? "Focused tools for every part of restaurant service" : "Practical guidance for your next digital project"}</span></div>}
        {items.map((item) => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => { setOpen(false); onNavigate?.(); }} className={mobile ? "mobile-nav-dropdown-link" : "nav-dropdown-link"}>
          <span className="font-semibold text-foreground">{item.label}</span>
          {!mobile && item.description && <span className="line-clamp-2 text-xs leading-relaxed text-foreground-muted">{item.description}</span>}
        </Link>)}
      </div>
    </div>
  );
}

export function SiteHeader({ logo, menuLogo }: { logo: ReactNode; menuLogo: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    const frame = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (query.matches) setMenuOpen(false); };
    query.addEventListener("change", onResize);
    return () => query.removeEventListener("change", onResize);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="content-shell py-3 sm:py-4">
          <div className={`grid h-[72px] grid-cols-[1fr_auto] items-center rounded-card border border-border bg-navigation-background px-4 transition-shadow duration-200 lg:grid-cols-[1fr_auto_1fr] ${scrolled ? "shadow-soft" : "shadow-card"}`}>
            <Link href="/" aria-label="MhStudio home" className="inline-flex min-h-[44px] w-fit items-center rounded-control">
              {logo}
            </Link>
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
              {navigationItems.map((item) => item.label === "Services" || item.label === "Resources" ? (
                <NavDropdown key={item.href} label={item.label} items={item.label === "Services" ? serviceNavigationItems : resourceNavigationItems} active={isActive(item.href)} pathname={pathname} />
              ) : (
                <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-tag px-1 text-sm font-medium transition-colors hover:text-accent-text ${isActive(item.href) ? "text-accent-text font-semibold" : "text-foreground-body"}`}>{item.label}</Link>
              ))}
            </nav>
            <Link href="/demo" className="button-primary hidden justify-self-end px-5 lg:inline-flex">Get Free Demo</Link>
            <button type="button" onClick={() => setMenuOpen(true)} className="icon-button lg:hidden" aria-label="Open menu" aria-expanded={menuOpen} aria-haspopup="dialog">
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} titleId="mobile-menu-title" className="menu-panel">
        <div className="dialog-heading">
          <Link href="/" onClick={() => setMenuOpen(false)} aria-label="MhStudio home" className="inline-flex min-h-[44px] items-center rounded-control">
            {menuLogo}
          </Link>
          <h2 id="mobile-menu-title" className="sr-only">Navigation</h2>
          <button type="button" onClick={() => setMenuOpen(false)} className="icon-button" aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <nav className="dialog-body flex flex-1 flex-col gap-2" aria-label="Mobile">
          {navigationItems.map((item) => item.label === "Services" || item.label === "Resources" ? (
            <NavDropdown key={item.href} label={item.label} items={item.label === "Services" ? serviceNavigationItems : resourceNavigationItems} active={isActive(item.href)} pathname={pathname} mobile onNavigate={() => setMenuOpen(false)} />
          ) : (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={isActive(item.href) ? "page" : undefined} className={`rounded-control px-4 py-3 text-lg font-semibold leading-snug transition-colors hover:bg-surface-secondary ${isActive(item.href) ? "bg-accent-soft text-accent-text" : "text-foreground"}`}>{item.label}</Link>
          ))}
        </nav>
        <div className="dialog-footer grid gap-3">
          <Link href="/demo" onClick={() => setMenuOpen(false)} className="button-primary w-full">Get Free Demo</Link>
          <Link href="/contact" onClick={() => setMenuOpen(false)} className="button-secondary w-full">Start Your Project</Link>
        </div>
      </Modal>
    </>
  );
}
