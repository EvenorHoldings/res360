import { CompareTray } from '@/components/CompareTray';
import { COMPANY, SUPPORT, DISCLOSURE, tel } from '@/data/company';
import { Link, useRouterState } from '@tanstack/react-router';
import { useState, type ReactNode } from 'react';
import { Menu, ArrowUpRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RebrandBanner } from '@/components/RebrandBanner';

/** Primary student routes. Investor and host-commercial pages live in the footer instead. */
const nav = [
  { label: 'Find a room', to: '/search' },
  { label: 'Rent calculator', to: '/', hash: 'rent-calculator' },
  { label: 'Saved', to: '/saved' },
  { label: 'Help', to: '/help' },
] as const;

import { AssistantWidget } from '@/components/AssistantWidget';
import { useFooterAccess } from '@/hooks/use-footer-access';

export function SiteFrame({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const access = useFooterAccess();
  return <div className="relative isolate flex min-h-screen flex-col bg-background font-sans text-foreground">
    <RebrandBanner />
    <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:p-3 focus:text-foreground">Skip to content</a>
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-[14px]">
      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-3 text-2xl font-bold focus-visible:ring-2 focus-visible:ring-ring"><span className="flex h-10 w-10 items-center justify-center rounded-sm bg-brand-navy text-lg text-brand-gold" aria-hidden="true">R</span>Res360</Link>
        <div className="hidden items-center gap-5 lg:flex">
          {nav.map((item) => <Link key={item.label} to={item.to} {...('hash' in item ? { hash: item.hash } : {})} className={`text-sm hover:underline ${path === item.to ? 'font-semibold decoration-brand-gold underline underline-offset-8' : ''}`}>{item.label}</Link>)}
          <Button asChild variant="outline" className="rounded-sm border-brand-navy text-brand-navy hover:bg-brand-navy/5"><Link to="/list">List your space</Link></Button>
          <Link to="/login" className="text-sm hover:underline">Login</Link>
          <Button asChild className="rounded-sm bg-brand-navy text-brand-on-dark hover:bg-brand-navy/90"><Link to="/signup">Sign up</Link></Button>
        </div>
        <Button variant="ghost" size="icon" aria-label={menu ? 'Close menu' : 'Open menu'} className="lg:hidden text-photo-foreground" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</Button>
      </nav>
      {menu && <div className="border-t border-border bg-background p-4 lg:hidden"><div className="mx-auto flex max-w-7xl flex-col gap-1">
        {nav.map((item) => <Link key={item.label} to={item.to} {...('hash' in item ? { hash: item.hash } : {})} onClick={() => setMenu(false)} className="min-h-11 px-3 py-3 text-sm hover:bg-photo-glass">{item.label}</Link>)}
        <Link to="/list" onClick={() => setMenu(false)} className="min-h-11 px-3 py-3 text-sm hover:bg-photo-glass">List your space</Link>
        <Link to="/login" onClick={() => setMenu(false)} className="min-h-11 px-3 py-3 text-sm hover:bg-photo-glass">Login</Link>
        <Link to="/signup" onClick={() => setMenu(false)} className="min-h-11 px-3 py-3 text-sm hover:bg-photo-glass">Sign up</Link>
      </div></div>}
    </header>
    {children}
    <AssistantWidget />
    <CompareTray />
    <footer className="border-t border-brand-gold bg-brand-navy px-5 py-12 text-sm text-brand-on-dark"><div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4"><div><Link to="/" className="font-bold">Res360</Link><p className="mt-2 max-w-[30ch] text-brand-on-dark/80">Every student. Every campus. Every home.</p><p className="mt-1 text-xs text-brand-on-dark/70">Res360 (formerly Residence24)</p></div><div><h2 className="font-semibold">Students</h2><div className="mt-2 flex flex-col gap-2"><Link to="/search">Find a Room</Link><Link to="/" hash="rent-calculator">Rent Calculator</Link><Link to="/saved">Saved</Link><Link to="/help">Help</Link></div></div><div><h2 className="font-semibold">Landlords</h2><div className="mt-2 flex flex-col gap-2"><Link to="/list">List Your Space</Link><Link to="/how-it-works">How it works</Link><Link to="/pricing">Pricing</Link></div></div><div><h2 className="font-semibold">Company</h2><div className="mt-2 flex flex-col gap-2"><Link to="/about">About Res360</Link><Link to="/pitch">Pitch · Investors</Link><Link to="/contact">Contact Us</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms &amp; Conditions</Link><Link to="/disclaimer">Platform Disclaimer</Link></div></div></div><div className="mx-auto mt-8 flex max-w-7xl flex-wrap gap-x-6 gap-y-3 border-t border-brand-on-dark/20 pt-5 text-xs text-brand-on-dark/80"><Link to="/safety">Safety Centre</Link><a href={`mailto:${SUPPORT.email}`}>{SUPPORT.email}</a><a href={tel(SUPPORT.phone)}>{SUPPORT.phone}</a>{access.signedIn && <Link to="/my-reports">My reports</Link>}{access.host && <Link to="/portfolio">Landlord workspace</Link>}{access.staff && <Link to="/operations">Staff operations</Link>}{access.safety && <Link to="/safety-operations">Safety staff</Link>}</div><div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-brand-on-dark/70"><p className="w-full max-w-4xl text-brand-on-dark/80">{DISCLOSURE}</p><span>© 2026 Res360 · {COMPANY.legalName}</span><a href="https://www.evenor.org" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-gold">Part of Evenor Holdings <ArrowUpRight size={14} /></a></div></footer>
  </div>;
}

export function PageBody({ title, children }: { title: string; children: ReactNode }) { return <SiteFrame><main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-16 sm:px-6 lg:px-8"><h1 className="mb-6 text-4xl font-bold">{title}</h1><div className="max-w-[65ch] space-y-4 leading-relaxed">{children}</div></main></SiteFrame>; }
